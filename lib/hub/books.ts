// Read layer for the private books page (/hub/books). Server-only (service-role client).
// Tables and views come from supabase/migrations/20261202_books.sql. The bots write through the books-api function.
import { db } from "./supabase";

export type BooksAccount = { name: string; type: "asset" | "liability" | "equity" | "income" | "expense" | "other_income"; currency: "USD" | "EUR"; institution: string | null; last4: string | null; in_qbo: boolean; sort_order: number; notes: string | null };
export type BalanceRow = { account: string; type: BooksAccount["type"]; currency: "USD" | "EUR"; sort_order: number; debits: number | string; credits: number | string; balance: number | string };
export type MonthlyRow = { month: string; account: string; type: "income" | "expense" | "other_income"; currency: "USD" | "EUR"; amount: number | string };
export type Snapshot = { id: number; as_of: string; snapshot_date: string; source_bot: string; feed: string; account_key: string; account_name: string; mask: string | null; kind: string; currency: string; current_balance: number | string | null; available_balance: number | string | null; books_account: string | null; status: "ok" | "stale" | "error"; note: string | null };
export type RentSchedule = { key: string; label: string; currency: "USD" | "EUR"; monthly_amount: number | string; due_day: number; first_charge_date: string; first_charge_amount: number | string | null; first_charge_note: string | null; lease_start: string; lease_end: string | null; match_to_mercury: boolean; flag_after_day: number | null; notes: string | null; active: boolean };
export type RentCharge = { id: number; schedule_key: string; period: string; due_date: string; amount: number | string; currency: "USD" | "EUR"; prorated: boolean; txn_id: string | null; status: "accrued" | "paid" | "late" | "booked" | "waived"; paid_on: string | null; paid_amount: number | string | null; paid_to: string | null; note: string | null };
export type Flag = { id: number; created_at: string; flag_date: string; severity: "info" | "warn" | "action"; kind: string; title: string; detail: string | null; amount: number | string | null; currency: string | null; due_date: string | null; source_bot: string; status: "open" | "resolved" | "dismissed"; resolved_at: string | null; resolved_note: string | null };
export type GreeceExpense = { id: number; expense_date: string; category: string; vendor: string | null; description: string | null; amount_eur: number | string; paid_from: string; receipt_ref: string | null; property_label: string };
export type Run = { id: number; bot: string; run_at: string; status: "ok" | "partial" | "error"; summary: string | null };
export type LedgerTxn = { txn_id: string; txn_date: string; type: string; payee: string | null; description: string | null; currency: "USD" | "EUR"; source: string | null; feed_id: string | null; books_lines: { line_no: number; account: string; debit: number | string; credit: number | string }[] };

export type BooksData =
  | { ready: false; reason: string }
  | {
      ready: true;
      accounts: BooksAccount[];
      balances: BalanceRow[];
      monthly: MonthlyRow[];
      snapshots: Snapshot[];
      schedules: RentSchedule[];
      charges: RentCharge[];
      flags: Flag[];
      greece: GreeceExpense[];
      runs: Run[];
      txnCount: number;
    };

function missingTable(err: { code?: string; message?: string } | null) {
  if (!err) return false;
  return err.code === "42P01" || err.code === "PGRST205" || /does not exist|schema cache/i.test(err.message ?? "");
}

export async function getBooks(): Promise<BooksData> {
  const c = db();
  const [accounts, balances, monthly, snaps, sched, charges, flags, greece, runs, txnCount] = await Promise.all([
    c.from("books_accounts").select("*").order("sort_order"),
    c.from("v_books_balances").select("*").order("sort_order"),
    c.from("v_books_monthly").select("*").order("month"),
    c.from("v_books_latest_snapshots").select("*").order("feed").order("account_key"),
    c.from("books_rent_schedule").select("*").order("key"),
    c.from("books_rent_charges").select("*").order("period", { ascending: false }).order("schedule_key"),
    c.from("books_flags").select("*").order("id", { ascending: false }).limit(200),
    c.from("books_greece_expenses").select("*").order("expense_date", { ascending: false }).limit(500),
    c.from("books_runs").select("*").order("run_at", { ascending: false }).limit(50),
    c.from("books_txns").select("txn_id", { count: "exact", head: true }),
  ]);
  const all = [accounts, balances, monthly, snaps, sched, charges, flags, greece, runs, txnCount];
  const bad = all.find((r) => r.error);
  if (bad?.error) {
    if (missingTable(bad.error)) return { ready: false, reason: "tables" };
    throw new Error(`Books query failed: ${bad.error.message}`);
  }
  return {
    ready: true,
    accounts: accounts.data as BooksAccount[],
    balances: balances.data as BalanceRow[],
    monthly: monthly.data as MonthlyRow[],
    snapshots: snaps.data as Snapshot[],
    schedules: sched.data as RentSchedule[],
    charges: charges.data as RentCharge[],
    flags: flags.data as Flag[],
    greece: greece.data as GreeceExpense[],
    runs: runs.data as Run[],
    txnCount: txnCount.count ?? 0,
  };
}

/** Ledger page: one month (YYYY-MM) and/or one account, newest first. */
export async function getLedger(opts: { month?: string; account?: string; limit?: number }): Promise<LedgerTxn[]> {
  const c = db();
  const limit = opts.limit ?? 200;
  let ids: string[] | null = null;
  if (opts.account) {
    const { data, error } = await c.from("books_lines").select("txn_id").eq("account", opts.account).limit(5000);
    if (error) throw new Error(`Books ledger query failed: ${error.message}`);
    ids = Array.from(new Set((data ?? []).map((r: { txn_id: string }) => r.txn_id)));
    if (ids.length === 0) return [];
  }
  let qb = c
    .from("books_txns")
    .select("txn_id, txn_date, type, payee, description, currency, source, feed_id, books_lines(line_no, account, debit, credit)")
    .order("txn_date", { ascending: false })
    .order("txn_id", { ascending: false })
    .limit(limit);
  if (opts.month && /^\d{4}-\d{2}$/.test(opts.month)) {
    const [y, m] = opts.month.split("-").map(Number);
    const next = m === 12 ? `${y + 1}-01-01` : `${y}-${String(m + 1).padStart(2, "0")}-01`;
    qb = qb.gte("txn_date", `${opts.month}-01`).lt("txn_date", next);
  }
  if (ids) qb = qb.in("txn_id", ids);
  const { data, error } = await qb;
  if (error) throw new Error(`Books ledger query failed: ${error.message}`);
  return (data ?? []) as unknown as LedgerTxn[];
}
