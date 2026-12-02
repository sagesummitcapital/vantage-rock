// Vantage Rock Financial — Books API (Money Feeds Desk + Books Desk). Supabase Edge Function "books-api".
// Separate from agent-api so the journal API is untouched. Same key table (public.api_keys, keys start "vrk_").
// Scopes: books:read, books:write. The page lives at /hub/books behind the Clerk owner login; this API is for the bots only.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { PostgrestClient } from "npm:@supabase/postgrest-js@1";

const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const db = new PostgrestClient(`${Deno.env.get("SUPABASE_URL")}/rest/v1`, {
  headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}` },
});

const DOC_VERSION = "books-2026-12-02";
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-api-key, content-type",
  "Access-Control-Allow-Methods": "GET, POST, PATCH, OPTIONS",
};
const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data, null, 2), {
    status,
    headers: { "Content-Type": "application/json", "X-Doc-Version": DOC_VERSION, ...cors },
  });
const fail = (status: number, error: string) => json({ error }, status);

async function sha256(s: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function authenticate(req: Request) {
  const h = req.headers.get("authorization") ?? "";
  const key = h.toLowerCase().startsWith("bearer ") ? h.slice(7).trim() : (req.headers.get("x-api-key") ?? "").trim();
  if (!key || !key.startsWith("vrk_")) return null;
  const { data } = await db.from("api_keys").select("id, agent, scopes, revoked_at")
    .eq("key_hash", await sha256(key)).maybeSingle();
  if (!data || data.revoked_at) return null;
  db.from("api_keys").update({ last_used_at: new Date().toISOString() }).eq("id", data.id).then(() => {});
  return data as { id: number; agent: string; scopes: string[] };
}

const clamp = (v: string | null, d = 100, max = 1000) => Math.min(Math.max(parseInt(v ?? "") || d, 1), max);
const BOT = /^[a-z0-9][a-z0-9-]{1,39}$/;

// Atomic writes all go through SQL functions (see supabase/migrations/20261202b_books_rpc.sql).
async function rpc(fn: string, args: Record<string, unknown>) {
  const { data, error } = await db.rpc(fn, args);
  if (error) throw error;
  return data;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  const url = new URL(req.url);
  const parts = url.pathname.split("/").filter(Boolean);
  const i = parts.indexOf("books-api");
  const route = i >= 0 ? parts.slice(i + 1) : parts;
  const q = url.searchParams;

  const who = await authenticate(req);
  if (!who) return fail(401, "Missing or invalid API key");
  const can = (s: string) => who.scopes.includes(s);
  const [r0, r1, r2] = route;

  try {
    if (!r0 || r0 === "health") {
      return json({ ok: true, agent: who.agent, scopes: who.scopes, doc_version: DOC_VERSION, time: new Date().toISOString() });
    }

    // ---------------- Reads ----------------
    if (req.method === "GET") {
      if (!can("books:read")) return fail(403, "books:read scope required");
      let qb;
      switch (r0) {
        case "accounts":
          qb = db.from("books_accounts").select("*").order("sort_order"); break;
        case "balances":
          qb = db.from("v_books_balances").select("*").order("sort_order"); break;
        case "monthly": {
          qb = db.from("v_books_monthly").select("*").order("month");
          if (q.get("from")) qb = qb.gte("month", q.get("from")!);
          break;
        }
        case "txns": {
          if (r1) {
            const { data, error } = await db.from("books_txns").select("*, books_lines(*)").eq("txn_id", r1).maybeSingle();
            if (error) throw error;
            return data ? json(data) : fail(404, "Not found");
          }
          qb = db.from("books_txns").select("*, books_lines(line_no, account, debit, credit)").order("txn_date", { ascending: false }).order("txn_id", { ascending: false });
          if (q.get("from")) qb = qb.gte("txn_date", q.get("from")!);
          if (q.get("to")) qb = qb.lte("txn_date", q.get("to")!);
          if (q.get("type")) qb = qb.eq("type", q.get("type")!);
          if (q.get("feed_id")) qb = qb.eq("feed_id", q.get("feed_id")!);
          if (q.get("source_id")) qb = qb.eq("source_id", q.get("source_id")!);
          break;
        }
        case "rent":
          if (r1 === "schedule") qb = db.from("books_rent_schedule").select("*").order("key");
          else if (r1 === "charges") {
            qb = db.from("books_rent_charges").select("*").order("period", { ascending: false });
            if (q.get("status")) qb = qb.eq("status", q.get("status")!);
            if (q.get("schedule_key")) qb = qb.eq("schedule_key", q.get("schedule_key")!);
          } else return fail(404, "Try rent/schedule or rent/charges");
          break;
        case "flags":
          qb = db.from("books_flags").select("*").order("id", { ascending: false });
          if (q.get("status")) qb = qb.eq("status", q.get("status")!);
          break;
        case "snapshots":
          if (r1 === "latest") qb = db.from("v_books_latest_snapshots").select("*").order("feed");
          else {
            qb = db.from("books_feed_snapshots").select("*").order("as_of", { ascending: false });
            if (q.get("account_key")) qb = qb.eq("account_key", q.get("account_key")!);
          }
          break;
        case "greece":
          if (r1 === "expenses") qb = db.from("books_greece_expenses").select("*").order("expense_date", { ascending: false });
          else return fail(404, "Try greece/expenses");
          break;
        case "runs":
          qb = db.from("books_runs").select("*").order("run_at", { ascending: false });
          if (q.get("bot")) qb = qb.eq("bot", q.get("bot")!);
          break;
        default:
          return fail(404, "Unknown route. Try: health, accounts, balances, monthly, txns, rent/schedule, rent/charges, flags, snapshots/latest, greece/expenses, runs");
      }
      const { data, error } = await qb.limit(clamp(q.get("limit")));
      if (error) throw error;
      return json({ [r0]: data });
    }

    // ---------------- Writes ----------------
    if (!can("books:write")) return fail(403, "books:write scope required");
    const b = await req.json().catch(() => null);
    if (!b || typeof b !== "object") return fail(400, "JSON body required");
    const bot = String(b.source_bot ?? b.bot ?? "");
    if (!BOT.test(bot)) return fail(400, "source_bot is required (lowercase letters, digits, dashes), e.g. books-desk or money-feeds-desk");
    b.source_bot = bot;
    if (b.bot !== undefined) b.bot = bot;

    if (req.method === "POST") {
      if (r0 === "txns") return json(await rpc("books_post_txns", { p: b }), 201);
      if (r0 === "snapshots") return json(await rpc("books_post_snapshots", { p: b }), 201);
      if (r0 === "flags") return json(await rpc("books_post_flags", { p: b }), 201);
      if (r0 === "rent" && r1 === "charges") return json(await rpc("books_upsert_rent_charges", { p: b }), 200);
      if (r0 === "greece" && r1 === "expenses") return json(await rpc("books_post_greece_expenses", { p: b }), 201);
      if (r0 === "runs") return json(await rpc("books_log_run", { p: b }), 201);
      return fail(404, "Unknown POST route");
    }
    if (req.method === "PATCH") {
      if (r0 === "txns" && r1) {
        if (typeof b.feed_id !== "string" || !b.feed_id) return fail(400, "feed_id is required");
        return json(await rpc("books_attach_feed_id", { p_txn_id: r1, p_feed_id: b.feed_id }));
      }
      if (r0 === "flags" && r1) {
        return json(await rpc("books_update_flag", { p_id: Number(r1), p_status: String(b.status ?? ""), p_note: b.note ?? null }));
      }
      return fail(404, "Unknown PATCH route");
    }
    return fail(405, "Method not allowed");
  } catch (e) {
    console.error(e);
    // Validation messages from the SQL functions are safe and useful to the bot; pass them through as 400.
    const msg = (e as { message?: string })?.message ?? "Server error";
    const code = (e as { code?: string })?.code ?? "";
    return fail(code === "P0001" || code.startsWith("23") || code.startsWith("22") ? 400 : 500, msg);
  }
});
