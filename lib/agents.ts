/**
 * The agent library. Shared by the homepage console (components/sections/Agents.tsx),
 * the homepage structured data (app/page.tsx) and, in prose, public/llms.txt, so
 * people and AI assistants read the same facts.
 *
 * Every figure inside a run (steps, tiles) is a sample run on illustrative data.
 * The selection follows what finance leaders say they want agents for in 2026:
 * variance analysis, rolling forecasts and scenarios, budget reallocation, cash
 * timing, intercompany matching, control monitoring, and data mapping.
 */

export type TeamId = "fpa" | "close" | "cash" | "reporting";

export type Team = {
  id: TeamId;
  name: string;
  line: string;
};

export type Agent = {
  id: string;
  team: TeamId;
  name: string;
  short: string;
  q: string;
  does: string;
  reads: string;
  steps: string[];
  tiles: { k: string; v: string }[];
  gate: { what: string; who: string };
  /** Folder in the free GitHub repo, for agents released open source. */
  repo?: string;
};

export const TEAMS: Team[] = [
  { id: "fpa", name: "FP&A and planning", line: "Forecasts, scenarios and variance, with the why attached." },
  { id: "close", name: "Close and control", line: "A faster close that a controller can sign." },
  { id: "cash", name: "Cash and treasury", line: "Cash you can see weeks ahead, not this morning's balance." },
  { id: "reporting", name: "Reporting and leadership", line: "Board packs, KPIs and briefs, every number sourced." },
];

/** What every run sits on. Shown as the foundation under the library. */
export const PLATFORM = [
  { name: "Company brain", does: "Chart of accounts, KPI definitions, policies and past board packs, versioned, so every agent answers in your terms." },
  { name: "Data mapping", does: "Pulls from the ERP, bank, billing, payroll and CRM, and maps it to one structure." },
  { name: "Orchestrator", does: "Runs agents in order, retries failures, and stops the run on any critical finding." },
  { name: "Access control", does: "Checks who can see what before any output leaves the system." },
];

export const AGENTS: Agent[] = [
  // ---------------------------------------------------------------- FP&A
  {
    id: "flux",
    team: "fpa",
    repo: "agents/flux-analysis",
    name: "Flux Analysis Agent",
    short: "Flux",
    q: "What changed in the P&L, why, and is it a problem?",
    does: "Produces variance with the explanation attached rather than a column of deltas. Corrections are captured, so next month's narrative is better than this month's.",
    reads: "P&L · budget · prior periods · last month's notes",
    steps: [
      "Pulled the P&L against prior month and budget",
      "11 lines over threshold (±5% and $10K)",
      "Gross margin −2.1 pts: mix shifted to lower-margin services",
      "Explanations drafted, each linked to its source entries",
      "Applied last month's 4 reviewer corrections",
    ],
    tiles: [
      { k: "Lines flagged", v: "11" },
      { k: "Explained", v: "11 / 11" },
      { k: "Corrections applied", v: "4" },
    ],
    gate: { what: "Variance narrative ready for the board pack", who: "FP&A lead" },
  },
  {
    id: "forecast",
    team: "fpa",
    repo: "agents/rolling-forecast",
    name: "Rolling Forecast Agent",
    short: "Forecast",
    q: "Is the forecast built on this week's numbers, and what moved since the last version?",
    does: "Refreshes forecast drivers from live data instead of last month's copy, logs every assumption it changed, and bridges the new version to the old one.",
    reads: "Actuals · CRM pipeline · headcount plan · driver model",
    steps: [
      "Loaded October actuals and this week's pipeline",
      "Updated 14 drivers: win rate, ramp, price, churn",
      "Re-ran the 18-month forecast with formulas intact",
      "EBITDA +$86K vs. last version: two deals pulled forward",
      "Every driver change logged with its source",
    ],
    tiles: [
      { k: "Drivers updated", v: "14" },
      { k: "EBITDA vs. last", v: "+$86K" },
      { k: "Changes logged", v: "14 / 14" },
    ],
    gate: { what: "New forecast version ready to publish", who: "FP&A lead" },
  },
  {
    id: "scenario",
    team: "fpa",
    repo: "agents/scenario-planning",
    name: "Scenario Agent",
    short: "Scenarios",
    q: "What happens to cash and covenants if the biggest assumptions go the wrong way?",
    does: "Recalculates base, downside and upside on current drivers, and runs any what-if leadership asks for, so the answer arrives in minutes rather than at the next offsite.",
    reads: "Forecast model · debt terms · cash plan",
    steps: [
      "Built base, downside and upside on current drivers",
      "Downside: 2 largest customers slip a quarter",
      "Covenant headroom falls to 1.3x in month 7",
      "Cash floor holds; hiring plan pauses in Q3",
      "What-if: new product launch delayed 60 days",
    ],
    tiles: [
      { k: "Scenarios", v: "3 + 1" },
      { k: "Lowest headroom", v: "1.3x" },
      { k: "Cash floor breached", v: "No" },
    ],
    gate: { what: "Scenario pack ready for leadership", who: "CFO" },
  },
  {
    id: "pva",
    team: "fpa",
    repo: "agents/plan-vs-actual",
    name: "Plan vs. Actual Agent",
    short: "Plan vs. actual",
    q: "Where did we miss plan, and was it timing, volume, price or cost?",
    does: "Compares every plan line to actuals and attributes each miss to its cause, so the conversation starts at what to do, not at what happened.",
    reads: "Budget · actuals · operating metrics",
    steps: [
      "Compared 64 plan lines to year-to-date actuals",
      "Revenue −3.2%: timing on 2 renewals, not lost deals",
      "Opex +4.8%: contractors over plan in Engineering",
      "Misses split by timing, volume, price and cost",
      "Full-year outlook updated from the attribution",
    ],
    tiles: [
      { k: "Lines compared", v: "64" },
      { k: "Timing vs. real", v: "60 / 40" },
      { k: "Outlook change", v: "−$110K" },
    ],
    gate: { what: "Budget review ready for department heads", who: "FP&A lead" },
  },
  {
    id: "realloc",
    team: "fpa",
    repo: "agents/budget-reallocation",
    name: "Budget Reallocation Agent",
    short: "Reallocation",
    q: "Where is budget sitting unused, and where would it earn more?",
    does: "Finds budget that will not be spent and spend that is outperforming, and proposes moves between them with the trade-off written out. Nothing moves without a decision.",
    reads: "Budget · commitments · spend · channel and team results",
    steps: [
      "Scanned 23 budget lines against commitments",
      "$140K unlikely to be spent in Q4 across 3 lines",
      "Paid search returning 2.4x on spend vs. 1.1x plan",
      "Proposed 2 moves, with the trade-off for each",
      "Impact on full-year EBITDA: neutral",
    ],
    tiles: [
      { k: "Unused budget", v: "$140K" },
      { k: "Moves proposed", v: "2" },
      { k: "EBITDA impact", v: "$0" },
    ],
    gate: { what: "2 reallocations proposed", who: "CFO" },
  },
  {
    id: "headcount",
    team: "fpa",
    repo: "agents/headcount-planning",
    name: "Headcount Planning Agent",
    short: "Headcount",
    q: "What does the hiring plan really cost, and what if start dates slip?",
    does: "Keeps the headcount plan tied to payroll, models fully loaded cost by role and start date, and shows what a slip or an acceleration does to the year.",
    reads: "HRIS · payroll · hiring plan · open requisitions",
    steps: [
      "Matched the hiring plan to 9 open requisitions",
      "Loaded cost per role: salary, tax, benefits, tools",
      "3 hires 6 weeks behind: −$62K spend this year",
      "Accelerating Sales hires: +$48K, pays back in 7 months",
      "Plan synced to the forecast",
    ],
    tiles: [
      { k: "Open roles", v: "9" },
      { k: "Slip impact", v: "−$62K" },
      { k: "Payback", v: "7 mo" },
    ],
    gate: { what: "Updated headcount plan", who: "CFO" },
  },
  {
    id: "unit",
    team: "fpa",
    repo: "agents/unit-economics",
    name: "Unit Economics Agent",
    short: "Unit economics",
    q: "Which customers, products and channels actually make money?",
    does: "Calculates contribution margin, CAC and payback by segment on your definitions, and shows which segments are carrying the rest.",
    reads: "Revenue by customer · COGS · S&M spend · CRM",
    steps: [
      "Allocated COGS and S&M to 4 segments",
      "Mid-market: 41% contribution margin, best in book",
      "Small accounts: payback 19 months, up from 14",
      "2 products below 20% margin after support cost",
      "Pricing questions drafted for the next review",
    ],
    tiles: [
      { k: "Segments", v: "4" },
      { k: "Best margin", v: "41%" },
      { k: "Below target", v: "2" },
    ],
    gate: { what: "Segment profitability review", who: "CFO" },
  },
  {
    id: "expense",
    team: "fpa",
    repo: "agents/expense-analysis",
    name: "Expense Agent",
    short: "Expense",
    q: "Which costs are trending up, and which ones need my attention?",
    does: "Runs cost lines month over month and pairs each movement with the reason it moved. Trend and cause in one pass.",
    reads: "GL detail · AP · cards · contracts",
    steps: [
      "Compared 18 cost lines against the last 6 months",
      "Software +18%: 9 new seats added in Sales",
      "Contractors +$41K: one-off systems migration",
      "Freight −6%: new carrier rate took effect",
      "Ranked by what needs a decision, not by size",
    ],
    tiles: [
      { k: "Lines moved", v: "5" },
      { k: "Need a decision", v: "2" },
      { k: "Explained", v: "5 / 5" },
    ],
    gate: { what: "2 cost decisions flagged", who: "CFO" },
  },

  // ---------------------------------------------------------------- Close
  {
    id: "close",
    team: "close",
    name: "Month-End Close Agent",
    short: "Close",
    q: "What is holding up the close, and how much can finish without my team touching it?",
    does: "Works accruals, reconciliations and journal entries, and knows the state of the close at any hour — what is open, what is blocking, and on whom. The controller keeps every judgment call.",
    reads: "GL · bank feeds · AP / AR sub-ledgers · payroll",
    steps: [
      "Pulled the trial balance: 412 accounts across 3 entities",
      "Bank reconciliations: 22 of 22 matched, 3 exceptions held",
      "Accruals drafted: 6 entries, calculation and support attached",
      "Intercompany tied out between all 3 entities",
      "Close status: day 3, 2 items blocking (AP cutoff, payroll true-up)",
    ],
    tiles: [
      { k: "Reconciled", v: "22 / 22" },
      { k: "Entries proposed", v: "6" },
      { k: "Blocking", v: "2" },
    ],
    gate: { what: "6 journal entries ready to post", who: "Controller" },
  },
  {
    id: "bankrec",
    team: "close",
    name: "Bank Reconciliation Agent",
    short: "Bank rec",
    q: "Does every bank line match the ledger, and what is left to clear?",
    does: "Matches every bank line to the cash ledger, clears what follows your rules, and hands a person only the exceptions, with a likely match suggested.",
    reads: "Bank feeds · cash ledger · matching rules",
    steps: [
      "Read 2,318 bank lines across 6 accounts",
      "2,291 matched by amount, date and reference",
      "19 cleared by rule: fees, sweeps, FX rounding",
      "8 exceptions, each with a suggested match",
      "Unreconciled difference: $0.00",
    ],
    tiles: [
      { k: "Auto-matched", v: "98.8%" },
      { k: "Exceptions", v: "8" },
      { k: "Difference", v: "$0" },
    ],
    gate: { what: "8 exceptions to approve", who: "Controller" },
  },
  {
    id: "interco",
    team: "close",
    name: "Intercompany Agent",
    short: "Intercompany",
    q: "Do balances agree across entities, and are eliminations ready?",
    does: "Matches balances across entities, resolves the differences it can explain, and prepares eliminations for consolidation.",
    reads: "Entity ledgers · intercompany agreements · FX rates",
    steps: [
      "Paired 146 intercompany balances across 4 entities",
      "139 agree; 7 differ by $23K in total",
      "5 explained: FX timing and one misposted fee",
      "2 escalated with both sides of the entry attached",
      "Elimination entries drafted for consolidation",
    ],
    tiles: [
      { k: "Balances paired", v: "146" },
      { k: "Explained", v: "5 / 7" },
      { k: "Eliminations", v: "Drafted" },
    ],
    gate: { what: "Eliminations ready to post", who: "Controller" },
  },
  {
    id: "revrec",
    team: "close",
    name: "Revenue Recognition Agent",
    short: "Revenue rec",
    q: "Is every dollar of revenue in the right period, tied to a contract?",
    does: "Matches every revenue transaction to its invoice or contract, builds the deferral and recognition schedule, and flags anything booked in the wrong period.",
    reads: "Billing · contracts · CRM · GL revenue accounts",
    steps: [
      "Matched 1,204 invoices to 312 contracts",
      "Deferred revenue schedule rolled forward",
      "3 annual prepayments recognized up front: corrected",
      "Multi-element deal split by standalone price",
      "Deferred revenue ties to the GL",
    ],
    tiles: [
      { k: "Invoices matched", v: "1,204" },
      { k: "Period errors", v: "3" },
      { k: "Ties to GL", v: "Yes" },
    ],
    gate: { what: "3 reclass entries ready", who: "Controller" },
  },
  {
    id: "tieout",
    team: "close",
    name: "Tie-Out Agent",
    short: "Tie-out",
    q: "Do the statements balance, and does every major account tie to its support?",
    does: "Confirms every account is present, the three statements agree with each other, and each balance sheet line ties to a schedule, before anyone starts analyzing.",
    reads: "Trial balance · schedules · prior close · processor data",
    steps: [
      "All 412 accounts present, no duplicates",
      "Balance sheet balances; cash flow ties to cash",
      "Fixed assets, prepaids and debt tie to schedules",
      "Processor payouts tie to recorded revenue",
      "1 variance: prepaid software $4.2K off schedule",
    ],
    tiles: [
      { k: "Checks run", v: "38" },
      { k: "Passed", v: "37" },
      { k: "Open items", v: "1" },
    ],
    gate: { what: "Close checklist ready to sign", who: "Controller" },
  },
  {
    id: "controls",
    team: "close",
    name: "Controls Monitor Agent",
    short: "Controls",
    q: "Did anything break policy, change after close, or get paid twice?",
    does: "Watches transactions and system changes against your policies, and flags duplicates, out-of-policy spend and edits to closed periods as they happen.",
    reads: "AP · cards · audit log · approval rules",
    steps: [
      "Screened 1,870 payments and card transactions",
      "1 likely duplicate invoice: $12,400 vendor bill",
      "4 card charges over policy without approval",
      "2 entries edited in a closed period: who and when",
      "Flags posted to the finance channel",
    ],
    tiles: [
      { k: "Screened", v: "1,870" },
      { k: "Duplicates", v: "1" },
      { k: "Policy flags", v: "6" },
    ],
    gate: { what: "6 flags for review", who: "Controller" },
  },

  // ---------------------------------------------------------------- Cash
  {
    id: "cash",
    team: "cash",
    name: "Cashflow Agent",
    short: "Collections",
    q: "Who owes us, which invoices are about to slip, and what have we done about it?",
    does: "Maps AR by client and invoice, flags what is at risk, and tracks follow-up. Every figure ties to a datapoint you can trace, not a summary assembled the morning it was asked for.",
    reads: "AR aging · billing · CRM · bank",
    steps: [
      "Read AR aging: 184 open invoices",
      "Scored slip risk by each client's payment history",
      "Flagged 7 invoices likely to pay late ($312K)",
      "Drafted follow-ups for the 3 largest, with invoice copies",
      "13-week cash view refreshed from this morning's balances",
    ],
    tiles: [
      { k: "Open AR", v: "$2.41M" },
      { k: "At risk", v: "$312K" },
      { k: "Follow-ups drafted", v: "3" },
    ],
    gate: { what: "3 collection emails ready to send", who: "CFO" },
  },
  {
    id: "13week",
    team: "cash",
    name: "13-Week Cash Agent",
    short: "13-week cash",
    q: "What does cash look like week by week for the next quarter?",
    does: "Rolls receivables, payables, payroll and committed spend into a 13-week forecast every day, and compares last week's forecast to what actually happened.",
    reads: "Bank · AR · AP · payroll calendar · debt schedule",
    steps: [
      "Opening cash $3.1M across 6 accounts",
      "Receipts timed by each customer's real pay history",
      "Payroll, rent, debt service and AP scheduled",
      "Low point: $1.4M in week 9",
      "Last week's forecast was within 2.1% of actual",
    ],
    tiles: [
      { k: "Low point", v: "$1.4M" },
      { k: "Week", v: "9" },
      { k: "Forecast accuracy", v: "97.9%" },
    ],
    gate: { what: "Weekly cash forecast", who: "CFO" },
  },
  {
    id: "runway",
    team: "cash",
    name: "Runway Agent",
    short: "Runway",
    q: "How much runway do we really have, and when do we need to act?",
    does: "Recalculates runway under base and downside on timing, not just cash divided by burn, and flags you before it crosses your floor.",
    reads: "Cash forecast · scenarios · credit facility",
    steps: [
      "Base case: 22 months on current plan",
      "Downside: 15 months if 2 renewals slip",
      "Floor set at 12 months: decision date is March",
      "Undrawn line adds 4 months if drawn",
      "Board summary drafted",
    ],
    tiles: [
      { k: "Base", v: "22 mo" },
      { k: "Downside", v: "15 mo" },
      { k: "Decide by", v: "March" },
    ],
    gate: { what: "Runway summary for the board", who: "CFO" },
  },
  {
    id: "payrun",
    team: "cash",
    name: "Payment Run Agent",
    short: "Payment run",
    q: "What should we pay this week, and what can wait without hurting anyone?",
    does: "Builds the payment run from vendor terms and due dates, captures early-pay discounts worth taking, and holds what can wait. It proposes; it never pays.",
    reads: "AP aging · vendor terms · cash position",
    steps: [
      "92 bills due in the next 14 days: $684K",
      "2 early-pay discounts worth $6.1K",
      "11 bills safe to hold to terms",
      "Critical vendors and payroll protected",
      "Run fits under this week's cash floor",
    ],
    tiles: [
      { k: "Proposed", v: "$512K" },
      { k: "Discounts", v: "$6.1K" },
      { k: "Held", v: "11" },
    ],
    gate: { what: "Payment run ready to approve", who: "CFO" },
  },

  // ---------------------------------------------------------------- Reporting
  {
    id: "board",
    team: "reporting",
    name: "Board Pack Agent",
    short: "Board pack",
    q: "Can the board pack be assembled from source, with every number traceable?",
    does: "Assembles the board deck from the close, the forecast and the KPIs, with every number linked back to its source, in the same format every quarter.",
    reads: "Close output · forecast · KPI definitions · last pack",
    steps: [
      "Pulled closed financials and the current forecast",
      "Built 14 slides in last quarter's format",
      "Every number linked to its source cell",
      "Commentary drafted from the flux and plan reviews",
      "3 numbers changed since the draft: marked",
    ],
    tiles: [
      { k: "Slides", v: "14" },
      { k: "Numbers sourced", v: "100%" },
      { k: "Changed since draft", v: "3" },
    ],
    gate: { what: "Board pack ready for review", who: "CFO" },
  },
  {
    id: "kpi",
    team: "reporting",
    name: "KPI Snapshot Agent",
    short: "KPIs",
    q: "Are we on track this week, and which number should I worry about?",
    does: "Produces the weekly KPI snapshot against targets, on your definitions, with the one or two measures that moved put at the top.",
    reads: "KPI definitions · billing · CRM · product data",
    steps: [
      "Calculated 12 KPIs on the agreed definitions",
      "9 on target, 2 watch, 1 off target",
      "Net revenue retention 104%, down from 108%",
      "Cause: 2 downgrades in the healthcare segment",
      "Snapshot posted to the leadership channel",
    ],
    tiles: [
      { k: "On target", v: "9 / 12" },
      { k: "Off target", v: "1" },
      { k: "NRR", v: "104%" },
    ],
    gate: { what: "Weekly snapshot", who: "CFO" },
  },
  {
    id: "commentary",
    team: "reporting",
    name: "Management Commentary Agent",
    short: "Commentary",
    q: "Can the monthly management report write itself, in our voice?",
    does: "Drafts management commentary in your voice from the month's numbers, with every claim tied to a source, so review time goes to judgment instead of wording.",
    reads: "Close output · flux notes · KPIs · last month's report",
    steps: [
      "Read the close, the flux notes and the KPI snapshot",
      "Drafted 6 sections in last month's structure",
      "Each claim linked to its number",
      "Tone matched to the last 3 approved reports",
      "2 statements flagged as needing a person's view",
    ],
    tiles: [
      { k: "Sections", v: "6" },
      { k: "Claims sourced", v: "100%" },
      { k: "Needs judgment", v: "2" },
    ],
    gate: { what: "Monthly report draft", who: "CFO" },
  },
  {
    id: "brief",
    team: "reporting",
    name: "Daily Brief Agent",
    short: "Daily brief",
    q: "What is on my plate today, and am I walking into every meeting prepared?",
    does: "Pulls CRM, email, calendar, call transcripts and project trackers into today's priorities and a brief for each meeting on the calendar.",
    reads: "Calendar · email · CRM · call notes · trackers",
    steps: [
      "Read calendar, inbox, CRM and yesterday's call notes",
      "4 meetings today, 2 need preparation",
      "Lender call at 10:00: covenant headroom summary attached",
      "Board follow-up is 3 days overdue: draft reply ready",
      "Brief delivered at 6:45 AM",
    ],
    tiles: [
      { k: "Meetings", v: "4" },
      { k: "Briefs written", v: "4" },
      { k: "Overdue", v: "1" },
    ],
    gate: { what: "1 reply drafted, not sent", who: "You" },
  },
];

export const teamOf = (id: TeamId) => TEAMS.find((t) => t.id === id)!;
