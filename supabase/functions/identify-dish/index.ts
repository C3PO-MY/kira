// Kira — identify-dish
// Supabase Edge Function that asks Google Gemini which dish is in a photo.
// It only ever answers with ids from the dish list the app sends, so calories
// always come from Kira's own table, never from the AI.
//
// Daily limit: each phone gets KIRA_DAILY_LIMIT photo guesses a day (default 10),
// and each internet connection gets 4× that, so a script can't burn the free quota.
// Counts live in the kira_ai_usage table (see supabase/setup.sql). Only hashed ids
// and counts are stored: no photos, no IP addresses.
//
// Secrets to set in Supabase (Edge Functions → Secrets):
//   GEMINI_API_KEY    your key from https://aistudio.google.com/apikey
//   ALLOWED_ORIGINS   your site, e.g. https://mirwan-max.github.io   (comma-separate several)
//   GEMINI_MODEL      optional, defaults to gemini-3.5-flash-lite
//   KIRA_DAILY_LIMIT  optional, defaults to 10

const KEY = Deno.env.get("GEMINI_API_KEY") ?? "";
const MODEL = Deno.env.get("GEMINI_MODEL") ?? "gemini-3.5-flash-lite";
const ALLOWED = (Deno.env.get("ALLOWED_ORIGINS") ?? "*").split(",").map((s) => s.trim()).filter(Boolean);
const LIMIT = Math.max(1, Number(Deno.env.get("KIRA_DAILY_LIMIT") ?? "10") || 10);
const IP_LIMIT = LIMIT * 4;
const SB_URL = Deno.env.get("SUPABASE_URL") ?? "";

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
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "content-type, authorization, apikey, x-client-info",
    "Vary": "Origin",
  };
}

function json(body: unknown, status: number, headers: Record<string, string>) {
  return new Response(JSON.stringify(body), { status, headers: { ...headers, "Content-Type": "application/json" } });
}

async function hash(s: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("kira:" + s));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
}

// Adds one to a counter and returns the new total. Returns 0 if the counter can't be reached.
async function take(bucket: string, day: string): Promise<number> {
  if (!SB_URL || !SB_KEY) return 0;
  const headers: Record<string, string> = { "Content-Type": "application/json", apikey: SB_KEY };
  if (!SB_KEY.startsWith("sb_")) headers.Authorization = `Bearer ${SB_KEY}`;
  try {
    const r = await fetch(`${SB_URL}/rest/v1/rpc/kira_ai_take`, { method: "POST", headers, body: JSON.stringify({ p_bucket: bucket, p_day: day }) });
    if (!r.ok) { console.error("usage counter failed", r.status, (await r.text()).slice(0, 200)); return 0; }
    return Number(await r.json()) || 0;
  } catch (e) { console.error("usage counter error", e); return 0; }
}

type Dish = { id: string; name: string; aliases?: string[] };

Deno.serve(async (req) => {
  const origin = req.headers.get("origin");
  const cors = corsFor(origin);
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (!ALLOWED.includes("*") && (!origin || !ALLOWED.includes(origin))) return json({ error: "origin_not_allowed" }, 403, cors);
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405, cors);
  if (!KEY) return json({ error: "missing_gemini_key" }, 500, cors);

  let body: { image?: string; mime?: string; dishes?: Dish[]; deviceId?: string };
  try { body = await req.json(); } catch { return json({ error: "bad_json" }, 400, cors); }
  const image = body.image;
  const mime = body.mime === "image/png" ? "image/png" : "image/jpeg";
  const dishes = Array.isArray(body.dishes) ? body.dishes.slice(0, 500) : [];
  if (typeof image !== "string" || image.length < 100 || image.length > 3_000_000) return json({ error: "bad_image" }, 400, cors);
  if (!dishes.length) return json({ error: "no_dishes" }, 400, cors);

  // ---- daily limit ----
  const day = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kuala_Lumpur" });
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
  const device = typeof body.deviceId === "string" && /^[A-Za-z0-9-]{8,64}$/.test(body.deviceId) ? body.deviceId : "";
  const ipCount = await take("ip:" + (await hash(ip)), day);
  if (ipCount > IP_LIMIT) return json({ error: "daily_limit", limit: LIMIT, remaining: 0 }, 429, cors);
  const devCount = device ? await take("dev:" + (await hash(device)), day) : ipCount;
  if (devCount > LIMIT) return json({ error: "daily_limit", limit: LIMIT, remaining: 0 }, 429, cors);
  const remaining = devCount ? Math.max(0, LIMIT - devCount) : null;

  const list = dishes
    .filter((d) => typeof d?.id === "string" && typeof d?.name === "string")
    .map((d) => `${d.id}: ${d.name}${d.aliases?.length ? ` (${d.aliases.slice(0, 3).join(", ")})` : ""}`)
    .join("\n");

  const prompt = `You identify Malaysian, Singaporean and Indonesian hawker, mamak, kopitiam, warung and kuih food, plus fast food from chains in Malaysia (McDonald's, KFC, Marrybrown, Pizza Hut, Burger King, A&W, 4Fingers, Domino's). For fast food, match the chain from packaging or branding when visible in a photo.
Choose ONLY from this list. Answer with ids exactly as written:
${list}

Return up to 3 likely dish ids, best first, each with a confidence from 0 to 1.
If the photo shows no food or drink, set isFood to false and return an empty list.
Never invent ids that are not in the list.`;

  const payload = {
    contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: mime, data: image } }] }],
    generationConfig: {
      temperature: 0,
      responseMimeType: "application/json",
      responseSchema: {
        type: "OBJECT",
        properties: {
          isFood: { type: "BOOLEAN" },
          matches: {
            type: "ARRAY",
            items: { type: "OBJECT", properties: { id: { type: "STRING" }, confidence: { type: "NUMBER" } }, required: ["id", "confidence"] },
          },
        },
        required: ["isFood", "matches"],
      },
    },
  };

  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(MODEL)}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": KEY },
    body: JSON.stringify(payload),
  });
  if (!r.ok) {
    const detail = (await r.text()).slice(0, 300);
    return json({ error: "gemini_error", status: r.status, detail }, 502, cors);
  }
  const j = await r.json();
  const text: string = (j?.candidates?.[0]?.content?.parts ?? []).map((p: { text?: string }) => p.text ?? "").join("");
  let out: { isFood?: boolean; matches?: { id: string; confidence: number }[] } = {};
  try { out = JSON.parse(text); } catch { out = { isFood: false, matches: [] }; }
  const ids = new Set(dishes.map((d) => d.id));
  const matches = (out.matches ?? [])
    .filter((m) => m && ids.has(m.id))
    .map((m) => ({ id: m.id, confidence: Math.max(0, Math.min(1, Number(m.confidence) || 0)) }))
    .slice(0, 3);
  return json({ isFood: out.isFood !== false, matches, limit: LIMIT, remaining }, 200, cors);
});
