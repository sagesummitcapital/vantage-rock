import type { Metadata } from "next";
import Link from "next/link";
import { getBooks, getLedger, type BalanceRow, type RentCharge } from "@/lib/hub/books";
import { requireOwner } from "@/lib/hub/owner";
import { Amount, Code, DoubleRule, Disclosure, Empty, Figure, Notice, PageHeader, Panel, Pill, SectionHeading, capsCls, inputCls, buttonCls } from "@/components/hub/ui";
import { day, dateTime, monthYear, num, one, phoenixToday } from "@/components/hub/format";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { absolute: "Books | Private hub" }, robots: { index: false, follow: false } };

const BOT_NAME: Record<string, string> = { "money-feeds-desk": "Money Feeds Desk", "books-desk": "Books Desk" };
const th = cn(capsCls, "py-2.5 pr-4");
const td = "py-2.5 pr-4 align-top";

export default async function BooksPage({ searchParams }: { searchParams: { [key: string]: string | string[] | undefined } }) {
  await requireOwner(); // defence in depth: the layout already gates /hub, this page holds the books

  const books = await getBooks();
  if (!books.ready) {
    return (
      <Notice label="Setup" title="The books tables are not in the database yet.">
        <p>
          Run the two files in <Code>supabase/migrations/</Code> (<Code>20261202_books.sql</Code>, then <Code>20261202b_books_rpc.sql</Code>) in the Supabase SQL editor, load the
          books data, and reload this page.
        </p>
      </Notice>
    );
  }

  const today = phoenixToday();
  const bal = new Map<string, BalanceRow>(books.balances.map((b) => [b.account, b]));
  const b = (name: string) => num(bal.get(name)?.balance);
  const usd = books.balances.filter((r) => r.currency === "USD");
  const eur = books.balances.filter((r) => r.currency === "EUR");
  const sumType = (rows: BalanceRow[], t: BalanceRow["type"]) => rows.filter((r) => r.type === t).reduce((s, r) => s + num(r.balance), 0);

  const income = sumType(usd, "income");
  const otherIncome = sumType(usd, "other_income");
  const expenses = sumType(usd, "expense");
  const netIncome = income + otherIncome - expenses;
  const assets = sumType(usd, "asset");
  const liabilities = sumType(usd, "liability");
  const equityPosted = sumType(usd, "equity");
  const equity = equityPosted + netIncome;
  const cash = b("Mercury Checking (6310)") + b("Mercury Savings (0295)");

  const greekBank = b("Greek Bank Account (EUR)");
  const athensIncome = b("Rental Income - Athens");
  const greeceSpend = books.greece.reduce((s, e) => s + num(e.amount_eur), 0);

  // Feed balance vs books balance, for accounts that exist in both
  const tie = books.snapshots.filter((s) => s.books_account).map((s) => {
    const booksBal = b(s.books_account as string);
    const feed = num(s.current_balance);
    return { s, booksBal, feed, diff: feed - booksBal };
  });

  // Monthly P&L (USD)
  const mUsd = books.monthly.filter((m) => m.currency === "USD");
  const months = Array.from(new Set(mUsd.map((m) => String(m.month).slice(0, 10)))).sort();
  const cell = new Map<string, number>(mUsd.map((m) => [`${m.account}|${String(m.month).slice(0, 10)}`, num(m.amount)]));
  const plSection = (type: "income" | "expense" | "other_income") =>
    books.accounts.filter((a) => a.type === type && a.currency === "USD" && months.some((mo) => cell.has(`${a.name}|${mo}`)));
  const secTotal = (names: string[], mo?: string) => names.reduce((s, n) => s + (mo ? cell.get(`${n}|${mo}`) ?? 0 : months.reduce((t, m2) => t + (cell.get(`${n}|${m2}`) ?? 0), 0)), 0);
  const incA = plSection("income"), expA = plSection("expense"), othA = plSection("other_income");

  // Rent
  const schedByKey = new Map(books.schedules.map((s) => [s.key, s]));
  const chargeStatus = (c: RentCharge): { label: string; tone: "pos" | "neg" | "brass" | "mute" } => {
    const s = schedByKey.get(c.schedule_key);
    if (c.status === "paid") return { label: "Paid", tone: "pos" };
    if (c.status === "booked") return { label: "Booked (EUR)", tone: "mute" };
    if (c.status === "waived") return { label: "Waived", tone: "mute" };
    const cutoff = new Date(`${c.period.slice(0, 7)}-${String(s?.flag_after_day ?? 10).padStart(2, "0")}T12:00:00Z`).toISOString().slice(0, 10);
    return c.status === "late" || today.iso > cutoff ? { label: "Unpaid", tone: "neg" } : { label: "Awaiting", tone: "brass" };
  };

  // Flags
  const openFlags = books.flags.filter((f) => f.status === "open");
  const closedFlags = books.flags.filter((f) => f.status !== "open");
  const sev = { action: 0, warn: 1, info: 2 } as const;
  openFlags.sort((a, c) => sev[a.severity] - sev[c.severity] || c.id - a.id);

  // Ledger
  const month = one(searchParams.month);
  const account = one(searchParams.account);
  const ledger = await getLedger({ month, account, limit: 200 });
  const monthOptions = Array.from(new Set(books.monthly.map((m) => String(m.month).slice(0, 7)))).sort().reverse();

  const lastRun = (bot: string) => books.runs.find((r) => r.bot === bot);
  const feedsRun = lastRun("money-feeds-desk");
  const booksRun = lastRun("books-desk");
  const latestSnap = books.snapshots.reduce<string | null>((m, s) => (!m || s.as_of > m ? s.as_of : m), null);

  const links = [["Balances", "#balances"], ["Feeds", "#feeds"], ["P&L", "#pnl"], ["Rent", "#rent"], ["Flags", "#flags"], ["Greece", "#greece"], ["Ledger", "#ledger"]];

  return (
    <>
      <PageHeader
        folio="vii."
        section="Books"
        title="Vantage Rock Financial books"
        lede="Kept daily from the bank, card, Coinbase and Robinhood feeds. Accrual basis, USD, with Greece shown separately in euros. Read-only: the bots post, you read."
        aside={
          <dl className="space-y-1.5 text-[12.5px] text-ink-dim">
            <div>
              <dt className="inline">Money Feeds Desk: </dt>
              <dd className="inline text-ink-muted">{feedsRun ? dateTime(feedsRun.run_at) : latestSnap ? `balances ${dateTime(latestSnap)}` : "no run yet"}</dd>
            </div>
            <div>
              <dt className="inline">Books Desk: </dt>
              <dd className="inline text-ink-muted">{booksRun ? dateTime(booksRun.run_at) : "no run yet"}</dd>
            </div>
            <div>{books.txnCount} transactions</div>
          </dl>
        }
      />

      <nav aria-label="Books sections" className="-mt-4 mb-10 flex flex-wrap gap-x-6 gap-y-2 text-[13px]">
        {links.map(([l, h]) => (
          <a key={h} href={h} className="text-ink-muted hover:text-ink">{l}</a>
        ))}
      </nav>

      {/* ---------------- Balances ---------------- */}
      <section>
        <SectionHeading id="balances" title="Balances" note="Books as of today, USD. Euros are separate." />
        <div className="grid grid-cols-2 gap-x-8 gap-y-8 pb-8 md:grid-cols-5">
          <Figure label="Cash (Mercury)" size="md" sub="checking + savings"><Amount value={cash} cents /></Figure>
          <Figure label="Card owed" size="md" sub="Blue Business Plus"><Amount value={b("Blue Business Plus Card (1006)")} cents /></Figure>
          <Figure label="Net income, YTD" size="md" sub="accrual"><Amount value={netIncome} cents colored /></Figure>
          <Figure label="Rent receivable" size="md" sub="owed, not yet received"><Amount value={b("Rent Receivable")} cents /></Figure>
          <Figure label="Greek bank (EUR)" size="md" sub="euros, no conversion"><Amount value={greekBank} currency="EUR" cents /></Figure>
        </div>
        <div className="grid gap-8 lg:grid-cols-2">
          <Panel className="p-5 md:p-6">
            <div className={capsCls}>Balance sheet (USD)</div>
            <table className="mt-3 w-full text-[13.5px]">
              <tbody>
                {usd.filter((r) => r.type === "asset" && (num(r.balance) !== 0 || r.account.startsWith("Mercury"))).map((r) => (
                  <tr key={r.account} className="border-b border-line"><td className="py-2 pr-4">{r.account}</td><td className="py-2 text-right"><Amount value={r.balance} cents /></td></tr>
                ))}
                <tr className="border-b border-line-strong font-medium"><td className="py-2 pr-4">Total assets</td><td className="py-2 text-right"><Amount value={assets} cents /></td></tr>
                {usd.filter((r) => r.type === "liability" && (num(r.balance) !== 0 || r.account.startsWith("Blue"))).map((r) => (
                  <tr key={r.account} className="border-b border-line"><td className="py-2 pr-4">{r.account}</td><td className="py-2 text-right"><Amount value={r.balance} cents /></td></tr>
                ))}
                <tr className="border-b border-line-strong font-medium"><td className="py-2 pr-4">Total liabilities</td><td className="py-2 text-right"><Amount value={liabilities} cents /></td></tr>
                {usd.filter((r) => r.type === "equity" && num(r.balance) !== 0).map((r) => (
                  <tr key={r.account} className="border-b border-line"><td className="py-2 pr-4">{r.account}</td><td className="py-2 text-right"><Amount value={r.balance} cents /></td></tr>
                ))}
                <tr className="border-b border-line"><td className="py-2 pr-4">Net income</td><td className="py-2 text-right"><Amount value={netIncome} cents /></td></tr>
                <tr className="border-b border-line-strong font-medium"><td className="py-2 pr-4">Total equity</td><td className="py-2 text-right"><Amount value={equity} cents /></td></tr>
                <tr className="font-medium"><td className="py-2 pr-4">Liabilities + equity</td><td className="py-2 text-right"><Amount value={liabilities + equity} cents /></td></tr>
              </tbody>
            </table>
            <p className="mt-3 text-[12.5px] text-ink-dim">
              {Math.abs(assets - (liabilities + equity)) < 0.005 ? "Assets equal liabilities plus equity." : <span className="text-[#B3322D]">Assets and liabilities + equity differ by {Math.abs(assets - liabilities - equity).toFixed(2)}.</span>}
            </p>
          </Panel>
          <Panel className="p-5 md:p-6">
            <div className={capsCls}>Euro accounts (separate, never converted)</div>
            <table className="mt-3 w-full text-[13.5px]">
              <tbody>
                {eur.map((r) => (
                  <tr key={r.account} className="border-b border-line"><td className="py-2 pr-4">{r.account}</td><td className="py-2 text-right"><Amount value={r.balance} currency="EUR" cents /></td></tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3 text-[12.5px] text-ink-dim">The Greek bank balance is what the books say, from rent booked on the 1st. It is not read from a Greek bank feed.</p>
          </Panel>
        </div>
      </section>

      {/* ---------------- Feeds ---------------- */}
      <section className="mt-14">
        <SectionHeading id="feeds" title="Daily feeds" note={latestSnap ? `latest ${dateTime(latestSnap)} Phoenix` : "no snapshot yet"} />
        {books.snapshots.length === 0 ? (
          <Empty title="No feed balances yet.">Money Feeds Desk posts balances here every morning.</Empty>
        ) : (
          <div className="-mx-5 overflow-x-auto px-5 md:mx-0 md:px-0">
            <table className="w-full min-w-[760px] border-collapse text-left text-[13.5px]">
              <thead><tr className="border-b border-line-strong">
                <th className={th}>Account</th><th className={th}>Source</th><th className={cn(th, "text-right")}>Balance</th><th className={cn(th, "text-right")}>Available</th><th className={cn(th, "text-right")}>Books</th><th className={cn(th, "text-right")}>Difference</th><th className={th}>As of</th>
              </tr></thead>
              <tbody>
                {books.snapshots.map((s) => {
                  const t = tie.find((x) => x.s.id === s.id);
                  return (
                    <tr key={s.id} className="border-b border-line">
                      <td className={td}>{s.account_name}{s.mask ? <span className="text-ink-dim"> ••{s.mask}</span> : null}{s.status !== "ok" ? <span className="ml-2"><Pill tone="neg">{s.status}</Pill></span> : null}</td>
                      <td className={cn(td, "capitalize text-ink-muted")}>{s.feed}</td>
                      <td className={cn(td, "text-right")}><Amount value={s.current_balance} currency={s.currency} cents /></td>
                      <td className={cn(td, "text-right")}>{s.available_balance == null ? "" : <Amount value={s.available_balance} currency={s.currency} cents />}</td>
                      <td className={cn(td, "text-right")}>{t ? <Amount value={t.booksBal} cents /> : <span className="text-ink-dim">not in books</span>}</td>
                      <td className={cn(td, "text-right")}>{t ? (Math.abs(t.diff) < 0.005 ? <Pill tone="pos">Ties</Pill> : <Amount value={t.diff} cents signed colored />) : ""}</td>
                      <td className={cn(td, "text-ink-dim")}>{dateTime(s.as_of)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <p className="mt-3 text-[12.5px] text-ink-dim">Coinbase and Robinhood are shown for the daily check only; they are not VRF books accounts.</p>
      </section>

      {/* ---------------- P&L ---------------- */}
      <section className="mt-14">
        <SectionHeading id="pnl" title="Profit and loss by month" note="USD, accrual" />
        {months.length === 0 ? (
          <Empty title="No income or expenses posted yet." />
        ) : (
          <div className="-mx-5 overflow-x-auto px-5 md:mx-0 md:px-0">
            <table className="w-full border-collapse text-left text-[13px]" style={{ minWidth: 220 + 90 * (months.length + 1) }}>
              <thead><tr className="border-b border-line-strong">
                <th className={th}>&nbsp;</th>
                {months.map((m) => <th key={m} className={cn(th, "text-right")}>{monthYear(m)}</th>)}
                <th className={cn(th, "text-right")}>Total</th>
              </tr></thead>
              <tbody>
                {([["Income", incA], ["Expenses", expA], ["Other income", othA]] as const).map(([label, rows]) => (
                  rows.length === 0 ? null : (
                    <PlBlock key={label} label={label} names={rows.map((r) => r.name)} months={months} cell={cell} total={secTotal(rows.map((r) => r.name))} totalBy={(mo) => secTotal(rows.map((r) => r.name), mo)} />
                  )
                ))}
                <tr className="border-t-2 border-navy font-medium">
                  <td className="py-3 pr-4">Net income</td>
                  {months.map((m) => <td key={m} className="py-3 pr-4 text-right"><Amount value={secTotal(incA.map((r) => r.name), m) + secTotal(othA.map((r) => r.name), m) - secTotal(expA.map((r) => r.name), m)} cents colored /></td>)}
                  <td className="py-3 text-right"><Amount value={netIncome} cents colored /></td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* ---------------- Rent ---------------- */}
      <section className="mt-14">
        <SectionHeading id="rent" title="Rent tracker" note="booked on the 1st of each month; a first month can be prorated" />
        <div className="grid gap-6 pb-8 md:grid-cols-3">
          {books.schedules.map((s) => {
            const mine = books.charges.filter((c) => c.schedule_key === s.key);
            const last = mine[0];
            return (
              <Panel key={s.key} className="p-5">
                <div className="flex items-center justify-between gap-3"><div className="font-display text-[19px] text-ink">{s.label}</div>{s.currency === "EUR" ? <Pill tone="brass">EUR</Pill> : null}</div>
                <div className="mt-3"><Amount value={s.monthly_amount} currency={s.currency} cents className="font-display text-[24px]" /> <span className="text-[12.5px] text-ink-dim">per month</span></div>
                <dl className="mt-3 space-y-1 text-[12.5px] text-ink-muted">
                  <div>{s.lease_end ? `Lease ${day(s.lease_start)} to ${day(s.lease_end)}` : `Rent starts ${day(s.lease_start)}`}</div>
                  {s.first_charge_amount != null ? <div>First month {day(s.first_charge_date)}: <Amount value={s.first_charge_amount} currency={s.currency} cents />{s.first_charge_note ? `, ${s.first_charge_note}` : ""}</div> : null}
                  <div>{last ? `Booked through ${monthYear(last.period)}` : "Nothing booked yet"}</div>
                  <div>{s.match_to_mercury ? "Receipts tracked per charge below" : "Kept in euros; not matched to a Mercury deposit"}</div>
                </dl>
              </Panel>
            );
          })}
        </div>
        {books.charges.length === 0 ? <Empty title="No rent charges yet." /> : (
          <div className="-mx-5 overflow-x-auto px-5 md:mx-0 md:px-0">
            <table className="w-full min-w-[720px] border-collapse text-left text-[13.5px]">
              <thead><tr className="border-b border-line-strong"><th className={th}>Month</th><th className={th}>Property</th><th className={th}>Due</th><th className={cn(th, "text-right")}>Amount</th><th className={th}>Status</th><th className={th}>Received</th></tr></thead>
              <tbody>
                {books.charges.map((c) => {
                  const st = chargeStatus(c);
                  return (
                    <tr key={c.id} className="border-b border-line">
                      <td className={td}>{monthYear(c.period)}{c.prorated ? <span className="ml-2 text-[11px] uppercase tracking-[0.1em] text-ink-dim">prorated</span> : null}</td>
                      <td className={td}>{schedByKey.get(c.schedule_key)?.label ?? c.schedule_key}</td>
                      <td className={cn(td, "text-ink-muted")}>{day(c.due_date)}</td>
                      <td className={cn(td, "text-right")}><Amount value={c.amount} currency={c.currency} cents /></td>
                      <td className={td}><Pill tone={st.tone}>{st.label}</Pill></td>
                      <td className={cn(td, "text-ink-muted")}>{c.paid_on ? `${day(c.paid_on)}${c.paid_to ? `, ${c.paid_to}` : ""}` : ""}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* ---------------- Flags ---------------- */}
      <section className="mt-14">
        <SectionHeading id="flags" title="Flags" note={`${openFlags.length} open`} />
        {openFlags.length === 0 ? <Empty title="No open flags.">Books Desk and Money Feeds Desk post anything that needs a look here.</Empty> : (
          <ul className="divide-y divide-line border-y border-line">
            {openFlags.map((f) => (
              <li key={f.id} className="flex flex-wrap items-start gap-x-4 gap-y-1 py-4">
                <Pill tone={f.severity === "action" ? "neg" : f.severity === "warn" ? "brass" : "mute"}>{f.severity}</Pill>
                <div className="min-w-[240px] flex-1">
                  <div className="text-[14px] font-medium text-ink">{f.title}</div>
                  {f.detail ? <p className="mt-1 text-[13px] leading-relaxed text-ink-muted">{f.detail}</p> : null}
                  <p className="mt-1 text-[12px] text-ink-dim">
                    {BOT_NAME[f.source_bot] ?? f.source_bot} &middot; {day(f.flag_date)}{f.due_date ? ` · due ${day(f.due_date)}` : ""}{f.amount != null ? <> · <Amount value={f.amount} currency={f.currency} cents /></> : null}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
        {closedFlags.length > 0 ? (
          <div className="mt-6">
            <Disclosure label="Resolved flags" meta={String(closedFlags.length)} panel={false}>
              <ul className="divide-y divide-line border-y border-line">
                {closedFlags.map((f) => (
                  <li key={f.id} className="py-3 text-[13px]"><span className="font-medium text-ink">{f.title}</span> <span className="text-ink-dim">· {f.status}{f.resolved_at ? ` ${day(f.resolved_at)}` : ""}</span>{f.resolved_note ? <span className="block text-ink-muted">{f.resolved_note}</span> : null}</li>
                ))}
              </ul>
            </Disclosure>
          </div>
        ) : null}
      </section>

      {/* ---------------- Greece ---------------- */}
      <section className="mt-14">
        <SectionHeading id="greece" title="Greece rental (EUR)" note="euros only, no conversion" />
        <div className="grid grid-cols-2 gap-x-8 gap-y-8 pb-8 md:grid-cols-4">
          <Figure label="Rent booked, YTD" size="md" sub="euro rent booked to the Greek account"><Amount value={athensIncome} currency="EUR" cents /></Figure>
          <Figure label="Expenses logged" size="md" sub={books.greece.length ? `${books.greece.length} entries` : "none yet"}><Amount value={greeceSpend} currency="EUR" cents /></Figure>
          <Figure label="Net, EUR" size="md" sub="rent less logged expenses"><Amount value={athensIncome - greeceSpend} currency="EUR" cents colored /></Figure>
          <Figure label="Greek bank (books)" size="md" sub="Greek Bank Account (EUR)"><Amount value={greekBank} currency="EUR" cents /></Figure>
        </div>
        {books.greece.length === 0 ? (
          <Empty title="No Greece expenses entered yet.">
            This table is ready. When you send expense numbers (date, category, vendor, euro amount, receipt reference), they land here in euros and roll into the net above.
          </Empty>
        ) : (
          <div className="-mx-5 overflow-x-auto px-5 md:mx-0 md:px-0">
            <table className="w-full min-w-[640px] border-collapse text-left text-[13.5px]">
              <thead><tr className="border-b border-line-strong"><th className={th}>Date</th><th className={th}>Category</th><th className={th}>Vendor</th><th className={th}>Note</th><th className={cn(th, "text-right")}>EUR</th><th className={th}>Receipt</th></tr></thead>
              <tbody>
                {books.greece.map((e) => (
                  <tr key={e.id} className="border-b border-line">
                    <td className={td}>{day(e.expense_date)}</td><td className={td}>{e.category}</td><td className={td}>{e.vendor}</td><td className={cn(td, "text-ink-muted")}>{e.description}</td>
                    <td className={cn(td, "text-right")}><Amount value={e.amount_eur} currency="EUR" cents /></td><td className={cn(td, "text-ink-dim")}>{e.receipt_ref}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* ---------------- Ledger ---------------- */}
      <section className="mt-14 pb-16">
        <SectionHeading id="ledger" title="Ledger" note={`${ledger.length}${ledger.length === 200 ? "+" : ""} shown, newest first`} />
        <form method="get" action="/hub/books#ledger" className="mb-6 flex flex-wrap items-end gap-4">
          <label className="block"><span className={capsCls}>Month</span>
            <select name="month" defaultValue={month ?? ""} className={cn(inputCls, "min-w-[160px]")}>
              <option value="">All</option>
              {monthOptions.map((m) => <option key={m} value={m}>{monthYear(`${m}-01`)}</option>)}
            </select>
          </label>
          <label className="block"><span className={capsCls}>Account</span>
            <select name="account" defaultValue={account ?? ""} className={cn(inputCls, "min-w-[260px]")}>
              <option value="">All</option>
              {books.accounts.map((a) => <option key={a.name} value={a.name}>{a.name}</option>)}
            </select>
          </label>
          <button type="submit" className={buttonCls}>Filter</button>
          {month || account ? <Link href="/hub/books#ledger" className="pb-2 text-[13px] text-ink-muted hover:text-ink">Clear</Link> : null}
        </form>
        {ledger.length === 0 ? <Empty title="Nothing matches that filter." /> : (
          <div className="-mx-5 overflow-x-auto px-5 md:mx-0 md:px-0">
            <table className="w-full min-w-[860px] border-collapse text-left text-[13px]">
              <thead><tr className="border-b border-line-strong"><th className={th}>Date</th><th className={th}>Type</th><th className={th}>Payee / description</th><th className={th}>Debit</th><th className={th}>Credit</th><th className={cn(th, "text-right")}>Amount</th><th className={th}>ID</th></tr></thead>
              <tbody>
                {ledger.map((t) => {
                  const lines = [...t.books_lines].sort((x, y) => x.line_no - y.line_no);
                  const drs = lines.filter((l) => num(l.debit) > 0).map((l) => l.account);
                  const crs = lines.filter((l) => num(l.credit) > 0).map((l) => l.account);
                  const amt = lines.reduce((s, l) => s + num(l.debit), 0);
                  return (
                    <tr key={t.txn_id} className="border-b border-line">
                      <td className={cn(td, "whitespace-nowrap")}>{day(t.txn_date)}</td>
                      <td className={cn(td, "text-ink-muted")}>{t.type}</td>
                      <td className={td}><div className="text-ink">{t.payee}</div><div className="max-w-[320px] text-[12px] text-ink-dim">{t.description}</div></td>
                      <td className={td}>{drs.join(", ")}</td>
                      <td className={td}>{crs.join(", ")}</td>
                      <td className={cn(td, "text-right")}><Amount value={amt} currency={t.currency} cents /></td>
                      <td className={cn(td, "whitespace-nowrap text-[11.5px] text-ink-dim")}>{t.txn_id}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <DoubleRule className="mt-10" />
      </section>
    </>
  );
}

function PlBlock({ label, names, months, cell, total, totalBy }: { label: string; names: string[]; months: string[]; cell: Map<string, number>; total: number; totalBy: (mo: string) => number }) {
  return (
    <>
      <tr><td colSpan={months.length + 2} className={cn(capsCls, "pb-1 pt-5")}>{label}</td></tr>
      {names.map((n) => (
        <tr key={n} className="border-b border-line">
          <td className="py-2 pr-4">{n}</td>
          {months.map((m) => <td key={m} className="py-2 pr-4 text-right">{cell.has(`${n}|${m}`) ? <Amount value={cell.get(`${n}|${m}`)} cents /> : <span className="text-ink-dim">&ndash;</span>}</td>)}
          <td className="py-2 text-right"><Amount value={months.reduce((s, m) => s + (cell.get(`${n}|${m}`) ?? 0), 0)} cents /></td>
        </tr>
      ))}
      <tr className="border-b border-line-strong font-medium">
        <td className="py-2 pr-4">Total {label.toLowerCase()}</td>
        {months.map((m) => <td key={m} className="py-2 pr-4 text-right"><Amount value={totalBy(m)} cents /></td>)}
        <td className="py-2 text-right"><Amount value={total} cents /></td>
      </tr>
    </>
  );
}
