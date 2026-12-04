/**
 * The five agents. Shared by the homepage console (components/sections/Agents.tsx)
 * and the homepage structured data (app/page.tsx), so people and AI assistants
 * read the same facts. Step figures are a sample run on illustrative data.
 */

export type Agent = {
  id: string;
  name: string;
  short: string;
  q: string;
  does: string;
  reads: string;
  steps: string[];
  tiles: { k: string; v: string }[];
  gate: { what: string; who: string };
};

export const AGENTS: Agent[] = [
  {
    id: "close",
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
    id: "cash",
    name: "Cashflow Agent",
    short: "Cashflow",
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
    id: "expense",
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
  {
    id: "flux",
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
    id: "brief",
    name: "Daily Brief Agent",
    short: "Daily Brief",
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
