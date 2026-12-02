-- Write path for the books bots. Called only by the books-api edge function (service role).
-- Every function is one atomic transaction: a bad item rolls the whole batch back with a clear message.

create or replace function public.books_post_txns(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  bot text := coalesce(nullif(p->>'source_bot',''), 'unknown');
  item jsonb; ln jsonb; idx int := 0;
  results jsonb := '[]'::jsonb;
  v_date date; v_cur text; v_id text; v_prefix text; v_seq int; v_existing text;
  v_feed text; v_src text; v_amt numeric; v_dr text; v_cr text; v_n int; v_d numeric; v_c numeric;
begin
  if jsonb_typeof(p->'txns') <> 'array' then raise exception 'txns (array) is required'; end if;
  perform pg_advisory_xact_lock(hashtext('books_post_txns'));
  for item in select * from jsonb_array_elements(p->'txns') loop
    idx := idx + 1;
    v_cur := upper(coalesce(nullif(item->>'currency',''), 'USD'));
    v_feed := nullif(item->>'feed_id','');
    v_src := nullif(item->>'source_id','');
    v_id := nullif(item->>'txn_id','');
    -- duplicate checks (idempotent re-posts)
    v_existing := null;
    if v_feed is not null then select txn_id into v_existing from books_txns where feed_id = v_feed; end if;
    if v_existing is null and v_src is not null then select txn_id into v_existing from books_txns where source_id = v_src; end if;
    if v_existing is null and v_id is not null then select txn_id into v_existing from books_txns where txn_id = v_id; end if;
    if v_existing is not null then
      results := results || jsonb_build_object('index', idx, 'status', 'duplicate', 'txn_id', v_existing);
      continue;
    end if;
    begin v_date := (item->>'date')::date; exception when others then raise exception 'txns[%]: date (YYYY-MM-DD) is required', idx; end;
    if v_date is null then raise exception 'txns[%]: date (YYYY-MM-DD) is required', idx; end if;
    if v_cur not in ('USD','EUR') then raise exception 'txns[%]: currency must be USD or EUR', idx; end if;
    if coalesce(item->>'type','') = '' then raise exception 'txns[%]: type is required', idx; end if;
    if v_id is null then
      v_prefix := case when v_cur = 'EUR' then 'VRF-EUR-' else 'VRF-' end || to_char(v_date, 'YYYYMMDD') || '-';
      select coalesce(max(substr(txn_id, length(v_prefix)+1)::int), 0) + 1 into v_seq
        from books_txns where txn_id ~ ('^' || v_prefix || '[0-9]{3}$');
      v_id := v_prefix || lpad(v_seq::text, 3, '0');
    end if;
    insert into books_txns (txn_id, txn_date, type, payee, description, currency, source, source_id, feed_id, created_by)
    values (v_id, v_date, item->>'type', nullif(item->>'payee',''), nullif(item->>'description',''), v_cur,
            nullif(item->>'source',''), v_src, v_feed, bot);
    if item ? 'lines' then
      v_n := 0;
      for ln in select * from jsonb_array_elements(item->'lines') loop
        v_n := v_n + 1;
        v_d := coalesce((ln->>'debit')::numeric, 0); v_c := coalesce((ln->>'credit')::numeric, 0);
        if not exists (select 1 from books_accounts where name = ln->>'account') then
          raise exception 'txns[%]: unknown account "%"', idx, ln->>'account'; end if;
        insert into books_lines (txn_id, line_no, account, debit, credit, memo)
          values (v_id, v_n, ln->>'account', v_d, v_c, nullif(ln->>'memo',''));
      end loop;
    else
      v_amt := (item->>'amount')::numeric; v_dr := item->>'dr'; v_cr := item->>'cr';
      if v_amt is null or v_amt <= 0 then raise exception 'txns[%]: amount must be greater than 0 (flip dr/cr for refunds)', idx; end if;
      if not exists (select 1 from books_accounts where name = v_dr) then raise exception 'txns[%]: unknown dr account "%"', idx, v_dr; end if;
      if not exists (select 1 from books_accounts where name = v_cr) then raise exception 'txns[%]: unknown cr account "%"', idx, v_cr; end if;
      insert into books_lines (txn_id, line_no, account, debit, credit) values (v_id, 1, v_dr, v_amt, 0), (v_id, 2, v_cr, 0, v_amt);
    end if;
    -- explicit balance + currency check so the error names the item
    select coalesce(sum(debit),0), coalesce(sum(credit),0) into v_d, v_c from books_lines where txn_id = v_id;
    if v_d <> v_c or v_d = 0 then raise exception 'txns[%]: does not balance (debits %, credits %)', idx, v_d, v_c; end if;
    if exists (select 1 from books_lines l join books_accounts a on a.name = l.account where l.txn_id = v_id and a.currency <> v_cur) then
      raise exception 'txns[%]: account currency does not match transaction currency %', idx, v_cur; end if;
    results := results || jsonb_build_object('index', idx, 'status', 'created', 'txn_id', v_id);
  end loop;
  return jsonb_build_object('results', results);
end $$;

create or replace function public.books_attach_feed_id(p_txn_id text, p_feed_id text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare cur text;
begin
  if coalesce(p_feed_id,'') = '' then raise exception 'feed_id is required'; end if;
  select feed_id into cur from books_txns where txn_id = p_txn_id;
  if not found then raise exception 'unknown txn_id %', p_txn_id; end if;
  if cur is not null and cur <> p_feed_id then raise exception 'txn % already has a different feed_id', p_txn_id; end if;
  update books_txns set feed_id = p_feed_id where txn_id = p_txn_id;
  return jsonb_build_object('txn_id', p_txn_id, 'feed_id', p_feed_id);
end $$;

create or replace function public.books_post_snapshots(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare bot text := coalesce(nullif(p->>'source_bot',''), 'unknown'); s jsonb; n int := 0; v_asof timestamptz;
begin
  if jsonb_typeof(p->'snapshots') <> 'array' then raise exception 'snapshots (array) is required'; end if;
  for s in select * from jsonb_array_elements(p->'snapshots') loop
    v_asof := coalesce((s->>'as_of')::timestamptz, (p->>'as_of')::timestamptz);
    if v_asof is null then raise exception 'as_of is required (ISO-8601 with offset)'; end if;
    insert into books_feed_snapshots (as_of, snapshot_date, source_bot, feed, account_key, account_name, mask, kind, currency,
                                      current_balance, available_balance, books_account, status, note)
    values (v_asof, (v_asof at time zone 'America/Phoenix')::date, bot, s->>'feed', s->>'account_key', s->>'account_name',
            nullif(s->>'mask',''), coalesce(nullif(s->>'kind',''),'bank'), upper(coalesce(nullif(s->>'currency',''),'USD')),
            (s->>'current_balance')::numeric, (s->>'available_balance')::numeric, nullif(s->>'books_account',''),
            coalesce(nullif(s->>'status',''),'ok'), nullif(s->>'note',''))
    on conflict (feed, account_key, as_of) do update set
      current_balance = excluded.current_balance, available_balance = excluded.available_balance,
      status = excluded.status, note = excluded.note, source_bot = excluded.source_bot;
    n := n + 1;
  end loop;
  return jsonb_build_object('saved', n);
end $$;

create or replace function public.books_post_flags(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare bot text := coalesce(nullif(p->>'source_bot',''), 'unknown'); f jsonb; ids jsonb := '[]'::jsonb; v_id bigint;
begin
  if jsonb_typeof(p->'flags') <> 'array' then raise exception 'flags (array) is required'; end if;
  for f in select * from jsonb_array_elements(p->'flags') loop
    insert into books_flags (flag_date, severity, kind, title, detail, account, txn_id, amount, currency, due_date, source_bot, dedupe_key)
    values (coalesce((f->>'flag_date')::date, (now() at time zone 'America/Phoenix')::date),
            coalesce(nullif(f->>'severity',''),'warn'), f->>'kind', f->>'title', nullif(f->>'detail',''), nullif(f->>'account',''),
            nullif(f->>'txn_id',''), (f->>'amount')::numeric, nullif(upper(f->>'currency'),''), (f->>'due_date')::date, bot,
            nullif(f->>'dedupe_key',''))
    on conflict (dedupe_key) where dedupe_key is not null do update set
      title = excluded.title, detail = excluded.detail, amount = excluded.amount, severity = excluded.severity, due_date = excluded.due_date
      where books_flags.status = 'open'
    returning id into v_id;
    ids := ids || coalesce(to_jsonb(v_id), 'null'::jsonb);   -- null when an already-resolved flag with the same key is left alone
  end loop;
  return jsonb_build_object('ids', ids);
end $$;

create or replace function public.books_update_flag(p_id bigint, p_status text, p_note text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare r books_flags;
begin
  if p_status not in ('open','resolved','dismissed') then raise exception 'status must be open, resolved or dismissed'; end if;
  update books_flags set status = p_status, resolved_note = coalesce(p_note, resolved_note),
         resolved_at = case when p_status = 'open' then null else now() end
   where id = p_id returning * into r;
  if not found then raise exception 'unknown flag id %', p_id; end if;
  return to_jsonb(r);
end $$;

-- Create or update rent charges (one per schedule + month). Provided fields overwrite, omitted fields are kept.
create or replace function public.books_upsert_rent_charges(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare c jsonb; s books_rent_schedule; v_period date; v_amt numeric; v_pro boolean; v_due date; n int := 0;
begin
  if jsonb_typeof(p->'charges') <> 'array' then raise exception 'charges (array) is required'; end if;
  for c in select * from jsonb_array_elements(p->'charges') loop
    select * into s from books_rent_schedule where key = c->>'schedule_key';
    if not found then raise exception 'unknown schedule_key "%"', c->>'schedule_key'; end if;
    v_period := date_trunc('month', (c->>'period')::date)::date;
    if v_period = date_trunc('month', s.first_charge_date)::date and s.first_charge_amount is not null then
      v_amt := s.first_charge_amount; v_pro := true; v_due := s.first_charge_date;
    else
      v_amt := s.monthly_amount; v_pro := false; v_due := v_period + (s.due_day - 1);
    end if;
    insert into books_rent_charges (schedule_key, period, due_date, amount, currency, prorated, txn_id, status, paid_on, paid_amount,
                                    paid_to, deposit_feed_id, note)
    values (s.key, v_period, coalesce((c->>'due_date')::date, v_due), coalesce((c->>'amount')::numeric, v_amt), s.currency,
            coalesce((c->>'prorated')::boolean, v_pro), nullif(c->>'txn_id',''),
            coalesce(nullif(c->>'status',''), case when s.match_to_mercury then 'accrued' else 'booked' end),
            (c->>'paid_on')::date, (c->>'paid_amount')::numeric, nullif(c->>'paid_to',''), nullif(c->>'deposit_feed_id',''),
            nullif(c->>'note',''))
    on conflict (schedule_key, period) do update set
      txn_id = coalesce(nullif(c->>'txn_id',''), books_rent_charges.txn_id),
      status = coalesce(nullif(c->>'status',''), books_rent_charges.status),
      paid_on = coalesce((c->>'paid_on')::date, books_rent_charges.paid_on),
      paid_amount = coalesce((c->>'paid_amount')::numeric, books_rent_charges.paid_amount),
      paid_to = coalesce(nullif(c->>'paid_to',''), books_rent_charges.paid_to),
      deposit_feed_id = coalesce(nullif(c->>'deposit_feed_id',''), books_rent_charges.deposit_feed_id),
      note = coalesce(nullif(c->>'note',''), books_rent_charges.note),
      amount = coalesce((c->>'amount')::numeric, books_rent_charges.amount),
      updated_at = now();
    n := n + 1;
  end loop;
  return jsonb_build_object('saved', n);
end $$;

create or replace function public.books_post_greece_expenses(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare bot text := coalesce(nullif(p->>'source_bot',''), 'unknown'); e jsonb; ids jsonb := '[]'::jsonb; v_id bigint;
begin
  if jsonb_typeof(p->'expenses') <> 'array' then raise exception 'expenses (array) is required'; end if;
  for e in select * from jsonb_array_elements(p->'expenses') loop
    if coalesce(e->>'currency','EUR') <> 'EUR' then raise exception 'Greece expenses are EUR only (no conversion)'; end if;
    insert into books_greece_expenses (expense_date, category, vendor, description, amount_eur, receipt_ref, ref, paid_from, txn_id, source, entered_by)
    values ((e->>'expense_date')::date, e->>'category', nullif(e->>'vendor',''), nullif(e->>'description',''),
            (e->>'amount_eur')::numeric, nullif(e->>'receipt_ref',''), nullif(e->>'ref',''),
            coalesce(nullif(e->>'paid_from',''), 'Greek Bank Account (EUR)'), nullif(e->>'txn_id',''), nullif(e->>'source',''), bot)
    on conflict (ref) where ref is not null do nothing
    returning id into v_id;
    ids := ids || coalesce(to_jsonb(v_id), 'null'::jsonb);   -- null = already recorded under that ref
  end loop;
  return jsonb_build_object('ids', ids);
end $$;

create or replace function public.books_log_run(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare r books_runs;
begin
  insert into books_runs (bot, run_at, status, summary, counts, report_ref)
  values (coalesce(nullif(p->>'bot',''), nullif(p->>'source_bot',''), 'unknown'), coalesce((p->>'run_at')::timestamptz, now()),
          coalesce(nullif(p->>'status',''),'ok'), p->>'summary', p->'counts', nullif(p->>'report_ref',''))
  returning * into r;
  return jsonb_build_object('id', r.id);
end $$;

-- Only the service role may call these or read the books tables.
do $$
declare fn text;
begin
  foreach fn in array array[
    'books_post_txns(jsonb)','books_attach_feed_id(text,text)','books_post_snapshots(jsonb)','books_post_flags(jsonb)',
    'books_update_flag(bigint,text,text)','books_upsert_rent_charges(jsonb)','books_post_greece_expenses(jsonb)','books_log_run(jsonb)']
  loop
    execute format('revoke all on function public.%s from public', fn);
    if exists (select 1 from pg_roles where rolname = 'anon') then execute format('revoke all on function public.%s from anon', fn); end if;
    if exists (select 1 from pg_roles where rolname = 'authenticated') then execute format('revoke all on function public.%s from authenticated', fn); end if;
    if exists (select 1 from pg_roles where rolname = 'service_role') then execute format('grant execute on function public.%s to service_role', fn); end if;
  end loop;
  -- books tables and views only (nothing else in the schema is touched)
  foreach fn in array array['books_accounts','books_txns','books_lines','books_rent_schedule','books_rent_charges',
    'books_greece_expenses','books_feed_snapshots','books_flags','books_runs','v_books_balances','v_books_monthly','v_books_latest_snapshots']
  loop
    if exists (select 1 from pg_roles where rolname = 'anon') then execute format('revoke all on public.%I from anon', fn); end if;
    if exists (select 1 from pg_roles where rolname = 'authenticated') then execute format('revoke all on public.%I from authenticated', fn); end if;
  end loop;
end $$;
