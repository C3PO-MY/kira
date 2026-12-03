// Kira — kira-steps
// Lets an iPhone Shortcut send today's step count to Kira, and lets the app fetch it.
//
//   Shortcut (no login):  GET or POST  ...?key=<sync code>&steps=6512[&date=2026-12-03]
//                          → plain-text reply, e.g. "Kira got 6,512 steps for Wed 3 Dec ✓"
//   App:                   GET ...?key=<sync code>   → { days: { "2026-12-03": { steps, at } } }
//
// The sync code is made on the phone and never stored here: only its SHA-256 hash is.
// No login, no Apple Health data other than the one daily step total.
// Tables and functions: supabase/steps.sql. Set "Verify JWT" OFF for this function.
// Uses the ALLOWED_ORIGINS secret for browser calls; Shortcuts send no Origin and are allowed.

const ALLOWED = (Deno.env.get("ALLOWED_ORIGINS") ?? "*").split(",").map((s) => s.trim()).filter(Boolean);
const SB_URL = Deno.env.get("SUPABASE_URL") ?? "";
const TZ = Deno.env.get("KIRA_TIMEZONE") ?? "Asia/Kuala_Lumpur";

function serverKey(): string {
  const legacy = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (legacy) return legacy;
  try {
    const keys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}");
    const first = Object.values(keys)[0];
    return typeof first === "string" ? first : "";
  } catch { return ""; }
}
const SB_KEY = serverKey();

function corsFor(origin: string | null): Record<string, string> {
  const allowAll = ALLOWED.includes("*");
  const allow = allowAll ? "*" : origin && ALLOWED.includes(origin) ? origin : ALLOWED[0] ?? "";
  return {
    "Access-Control-Allow-Origin": allow,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "content-type, authorization, apikey, x-client-info",
    "Vary": "Origin",
  };
}
const json = (body: unknown, status: number, h: Record<string, string>) =>
  new Response(JSON.stringify(body), { status, headers: { ...h, "Content-Type": "application/json" } });
const text = (body: string, status: number, h: Record<string, string>) =>
  new Response(body, { status, headers: { ...h, "Content-Type": "text/plain; charset=utf-8" } });

async function hash(s: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("kira-steps:" + s));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function rpc(name: string, args: Record<string, unknown>) {
  const headers: Record<string, string> = { "Content-Type": "application/json", apikey: SB_KEY };
  if (!SB_KEY.startsWith("sb_")) headers.Authorization = `Bearer ${SB_KEY}`;
  const r = await fetch(`${SB_URL}/rest/v1/rpc/${name}`, { method: "POST", headers, body: JSON.stringify(args) });
  if (!r.ok) throw new Error(`${name} ${r.status} ${(await r.text()).slice(0, 200)}`);
  const t = await r.text();
  return t ? JSON.parse(t) : null;
}

const isDay = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s + "T00:00:00Z"));
const todayIn = (tz: string) => new Date().toLocaleDateString("en-CA", { timeZone: tz });

Deno.serve(async (req) => {
  const origin = req.headers.get("origin");
  const cors = corsFor(origin);
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  // Browsers must come from Kira's site. Shortcuts and other apps send no Origin.
  if (origin && !ALLOWED.includes("*") && !ALLOWED.includes(origin)) return json({ error: "origin_not_allowed" }, 403, cors);
  if (req.method !== "GET" && req.method !== "POST") return json({ error: "method_not_allowed" }, 405, cors);
  if (!SB_URL || !SB_KEY) return json({ error: "not_configured" }, 500, cors);

  // Read params from the URL, then let a JSON or form body override them.
  const url = new URL(req.url);
  const p: Record<string, string> = {};
  url.searchParams.forEach((v, k) => { p[k] = v; });
  if (req.method === "POST") {
    try {
      const ct = req.headers.get("content-type") ?? "";
      if (ct.includes("json")) Object.assign(p, Object.fromEntries(Object.entries(await req.json()).map(([k, v]) => [k, String(v)])));
      else if (ct.includes("form")) (await req.formData()).forEach((v, k) => { p[k] = String(v); });
    } catch { /* fall back to URL params */ }
  }

  const key = (p.key ?? "").trim();
  if (!/^kira-[a-z0-9]{16,48}$/.test(key)) return text("Kira: that sync code doesn't look right. Copy it again from Kira → Settings → iPhone step sync.", 400, cors);
  const bucket = await hash(key);

  try {
    if (p.steps !== undefined && p.steps !== "") {
      // Shortcuts may send "6512", "6,512" or "6512.0".
      const n = Math.round(Number(String(p.steps).replace(/[^\d.]/g, "")));
      if (!Number.isFinite(n) || n < 0 || n > 100000) return text("Kira: the step count wasn't a number between 0 and 100,000.", 400, cors);
      const day = p.date && isDay(p.date) ? p.date : todayIn(TZ);
      await rpc("kira_steps_put", { p_bucket: bucket, p_day: day, p_steps: n });
      const label = new Date(day + "T12:00:00Z").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
      return text(`Kira got ${n.toLocaleString("en-US")} steps for ${label} ✓`, 200, cors);
    }
    const from = new Date(Date.now() - 14 * 864e5).toISOString().slice(0, 10);
    const rows = (await rpc("kira_steps_get", { p_bucket: bucket, p_from: from })) as { day: string; steps: number; updated_at: string }[] ?? [];
    const days: Record<string, { steps: number; at: string }> = {};
    rows.forEach((r) => { days[r.day] = { steps: r.steps, at: r.updated_at }; });
    return json({ days }, 200, cors);
  } catch (e) {
    console.error(e);
    return text("Kira: couldn't save right now. Try again in a minute.", 502, cors);
  }
});
