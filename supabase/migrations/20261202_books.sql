-- Vantage Rock Financial: private books (VRF books, bank-feed snapshots, rent tracker, Greece EUR expenses).
-- SCHEMA ONLY. No figures, names or addresses live in this repo (it is public); data is loaded separately.
-- Server-only: RLS is on and there are no policies, so only the service role (hub page + books-api function) can touch it.
-- Safe to run twice.

create table if not exists public.books_accounts (
  name            text primary key,                    -- exact chart-of-accounts name
  type            text not null check (type in ('asset','liability','equity','income','expense','other_income')),
  currency        text not null default 'USD' check (currency in ('USD','EUR')),
  institution     text,
  last4           text,
  in_qbo          boolean not null default true,       -- false = added by Books Desk, not yet in the Founder's QuickBooks file
  sort_order      int not null default 100,
  active          boolean not null default true,
  notes           text,
  created_at      timestamptz not null default now()
);

create table if not exists public.books_txns (
  txn_id          text primary key,                    -- VRF-YYYYMMDD-NNN (USD) or VRF-EUR-YYYYMMDD-NNN (EUR)
  txn_date        date not null,
  type            text not null,                       -- Expense, Deposit, Transfer, Credit Card Payment, Rent Accrual, Rent Receipt ...
  payee           text,
  description     text,
  currency        text not null default 'USD' check (currency in ('USD','EUR')),
  source          text,                                -- where the entry came from (text)
  source_id       text,                                -- internal key, e.g. RENT-<LEASE>-YYYY-MM
  feed_id         text,                                -- Mercury / Plaid transaction id once matched
  created_by      text not null default 'unknown',     -- csv-load | books-desk | money-feeds-desk | founder
  created_at      timestamptz not null default now()
);
create unique index if not exists books_txns_feed_id_uq on public.books_txns (feed_id) where feed_id is not null;
create unique index if not exists books_txns_source_id_uq on public.books_txns (source_id) where source_id is not null;
create index if not exists books_txns_date_ix on public.books_txns (txn_date desc);

create table if not exists public.books_lines (
  id              bigserial primary key,
  txn_id          text not null references public.books_txns(txn_id) on delete cascade,
  line_no         int  not null,
  account         text not null references public.books_accounts(name),
  debit           numeric(14,2) not null default 0 check (debit >= 0),
  credit          numeric(14,2) not null default 0 check (credit >= 0),
  memo            text,
  unique (txn_id, line_no),
  check ((debit = 0) <> (credit = 0))                  -- each line is exactly one side
);
create index if not exists books_lines_account_ix on public.books_lines (account);

-- Every transaction must balance, and every line must be in the transaction's currency.
create or replace function public.books_check_txn() returns trigger language plpgsql as $$
declare t text; d numeric; c numeric; cur text; bad int;
begin
  t := coalesce(new.txn_id, old.txn_id);
  if not exists (select 1 from public.books_txns where txn_id = t) then return null; end if;
  select coalesce(sum(debit),0), coalesce(sum(credit),0) into d, c from public.books_lines where txn_id = t;
  if d <> c then raise exception 'books: transaction % does not balance (debits %, credits %)', t, d, c; end if;
  if d = 0 then raise exception 'books: transaction % has no lines', t; end if;
  select currency into cur from public.books_txns where txn_id = t;
  select count(*) into bad from public.books_lines l join public.books_accounts a on a.name = l.account
    where l.txn_id = t and a.currency <> cur;
  if bad > 0 then raise exception 'books: transaction % mixes currencies (txn is %)', t, cur; end if;
  return null;
end $$;
drop trigger if exists books_lines_balance on public.books_lines;
create constraint trigger books_lines_balance after insert or update on public.books_lines
  deferrable initially deferred for each row execute function public.books_check_txn();

-- Rent: one schedule row per lease, one charge row per month.
create table if not exists public.books_rent_schedule (
  key             text primary key,                    -- e.g. a short lease key
  label           text not null,                       -- property label shown on the page
  currency        text not null default 'USD' check (currency in ('USD','EUR')),
  monthly_amount  numeric(14,2) not null,
  due_day         int not null default 1,
  first_charge_date date not null,                     -- first booking date
  first_charge_amount numeric(14,2),                   -- prorated first month (null = full amount)
  first_charge_note text,
  lease_start     date not null,
  lease_end       date,
  receivable_account text references public.books_accounts(name),   -- debit side when booked
  income_account  text not null references public.books_accounts(name),
  match_to_mercury boolean not null default true,      -- false = not matched to a Mercury deposit
  flag_after_day  int default 10,                      -- flag if still unpaid after this day of the month
  lease_end_alert_days int default 30,
  active          boolean not null default true,
  notes           text
);

create table if not exists public.books_rent_charges (
  id              bigserial primary key,
  schedule_key    text not null references public.books_rent_schedule(key),
  period          date not null,                       -- first day of the rent month
  due_date        date not null,
  amount          numeric(14,2) not null,
  currency        text not null default 'USD' check (currency in ('USD','EUR')),
  prorated        boolean not null default false,
  txn_id          text references public.books_txns(txn_id),
  status          text not null default 'accrued' check (status in ('accrued','paid','late','booked','waived')),
  paid_on         date,
  paid_amount     numeric(14,2),
  paid_to         text,                                -- where the money landed
  deposit_feed_id text,
  note            text,
  updated_at      timestamptz not null default now(),
  unique (schedule_key, period)
);

-- Greece rental expenses: EUR only, empty until the Founder supplies numbers.
create table if not exists public.books_greece_expenses (
  id              bigserial primary key,
  expense_date    date not null,
  category        text not null,
  vendor          text,
  description     text,
  amount_eur      numeric(14,2) not null check (amount_eur > 0),
  currency        text not null default 'EUR' check (currency = 'EUR'),
  property_label  text not null default 'Greece',
  paid_from       text not null default 'Greek Bank Account (EUR)',
  receipt_ref     text,
  ref             text,                                -- optional idempotency key so a re-run never double-posts
  txn_id          text references public.books_txns(txn_id),
  source          text,
  entered_by      text not null default 'unknown',
  created_at      timestamptz not null default now()
);
create unique index if not exists books_greece_expenses_ref_uq on public.books_greece_expenses (ref) where ref is not null;
create index if not exists books_greece_expenses_date_ix on public.books_greece_expenses (expense_date desc);

-- Daily balance snapshots from the bank-feed bot (Mercury, Plaid cards, Coinbase, Robinhood). Balances only.
create table if not exists public.books_feed_snapshots (
  id              bigserial primary key,
  as_of           timestamptz not null,
  snapshot_date   date not null,                       -- Phoenix date of the run
  source_bot      text not null,
  feed            text not null check (feed in ('mercury','plaid','coinbase','robinhood','other')),
  account_key     text not null,                       -- stable key, e.g. mercury-<last4>
  account_name    text not null,
  mask            text,
  kind            text not null default 'bank' check (kind in ('bank','card','crypto','brokerage','other')),
  currency        text not null default 'USD' check (currency in ('USD','EUR')),
  current_balance numeric(16,4),
  available_balance numeric(16,4),
  books_account   text references public.books_accounts(name),  -- chart account this feed ties to (null = not a VRF books account)
  status          text not null default 'ok' check (status in ('ok','stale','error')),
  note            text,
  created_at      timestamptz not null default now(),
  unique (feed, account_key, as_of)
);
create index if not exists books_feed_snapshots_ix on public.books_feed_snapshots (account_key, as_of desc);

create table if not exists public.books_flags (
  id              bigserial primary key,
  created_at      timestamptz not null default now(),
  flag_date       date not null default current_date,
  severity        text not null default 'warn' check (severity in ('info','warn','action')),
  kind            text not null,                       -- rent_unpaid, unmatched_feed_txn, tie_out_diff, stale_feed, needs_founder, reminder ...
  title           text not null,
  detail          text,
  account         text,
  txn_id          text,
  amount          numeric(14,2),
  currency        text check (currency in ('USD','EUR')),
  due_date        date,
  source_bot      text not null default 'unknown',
  dedupe_key      text,
  status          text not null default 'open' check (status in ('open','resolved','dismissed')),
  resolved_at     timestamptz,
  resolved_note   text
);
create unique index if not exists books_flags_dedupe_uq on public.books_flags (dedupe_key) where dedupe_key is not null;
create index if not exists books_flags_status_ix on public.books_flags (status, flag_date desc);

create table if not exists public.books_runs (
  id              bigserial primary key,
  bot             text not null,
  run_at          timestamptz not null default now(),
  status          text not null default 'ok' check (status in ('ok','partial','error')),
  summary         text,
  counts          jsonb,
  report_ref      text
);
create index if not exists books_runs_ix on public.books_runs (bot, run_at desc);

-- ---------- Views (read side) ----------
-- Balance in the account's natural direction: assets/expenses = debit - credit; liabilities/equity/income = credit - debit.
create or replace view public.v_books_balances as
select a.name as account, a.type, a.currency, a.sort_order,
       coalesce(sum(l.debit),0) as debits, coalesce(sum(l.credit),0) as credits,
       case when a.type in ('asset','expense') then coalesce(sum(l.debit - l.credit),0)
            else coalesce(sum(l.credit - l.debit),0) end as balance
from public.books_accounts a
left join public.books_lines l on l.account = a.name
group by a.name, a.type, a.currency, a.sort_order;

create or replace view public.v_books_monthly as
select date_trunc('month', t.txn_date)::date as month, l.account, a.type, a.currency,
       case when a.type in ('asset','expense') then sum(l.debit - l.credit) else sum(l.credit - l.debit) end as amount
from public.books_lines l
join public.books_txns t on t.txn_id = l.txn_id
join public.books_accounts a on a.name = l.account
where a.type in ('income','expense','other_income')
group by 1, l.account, a.type, a.currency;

create or replace view public.v_books_latest_snapshots as
select distinct on (feed, account_key) *
from public.books_feed_snapshots
order by feed, account_key, as_of desc;

-- ---------- Lock it down ----------
alter table public.books_accounts        enable row level security;
alter table public.books_txns            enable row level security;
alter table public.books_lines           enable row level security;
alter table public.books_rent_schedule   enable row level security;
alter table public.books_rent_charges    enable row level security;
alter table public.books_greece_expenses enable row level security;
alter table public.books_feed_snapshots  enable row level security;
alter table public.books_flags           enable row level security;
alter table public.books_runs            enable row level security;
alter view public.v_books_balances         set (security_invoker = true);
alter view public.v_books_monthly          set (security_invoker = true);
alter view public.v_books_latest_snapshots set (security_invoker = true);
