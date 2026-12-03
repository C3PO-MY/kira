// Kira — identify-dish
// Supabase Edge Function that asks Google Gemini which dish is in a photo.
// It only ever answers with ids from the dish list the app sends, so calories
// always come from Kira's own table, never from the AI.
//
// Secrets to set in Supabase (Edge Functions → Secrets):
//   GEMINI_API_KEY   your key from https://aistudio.google.com/apikey
//   ALLOWED_ORIGINS  your site, e.g. https://mirwan-max.github.io   (comma-separate several)
//   GEMINI_MODEL     optional, defaults to gemini-3.5-flash-lite

const KEY = Deno.env.get("GEMINI_API_KEY") ?? "";
const MODEL = Deno.env.get("GEMINI_MODEL") ?? "gemini-3.5-flash-lite";
const ALLOWED = (Deno.env.get("ALLOWED_ORIGINS") ?? "*").split(",").map((s) => s.trim()).filter(Boolean);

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

type Dish = { id: string; name: string; aliases?: string[] };

Deno.serve(async (req) => {
  const origin = req.headers.get("origin");
  const cors = corsFor(origin);
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (!ALLOWED.includes("*") && (!origin || !ALLOWED.includes(origin))) return json({ error: "origin_not_allowed" }, 403, cors);
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405, cors);
  if (!KEY) return json({ error: "missing_gemini_key" }, 500, cors);

  let body: { image?: string; mime?: string; dishes?: Dish[] };
  try { body = await req.json(); } catch { return json({ error: "bad_json" }, 400, cors); }
  const image = body.image;
  const mime = body.mime === "image/png" ? "image/png" : "image/jpeg";
  const dishes = Array.isArray(body.dishes) ? body.dishes.slice(0, 500) : [];
  if (typeof image !== "string" || image.length < 100 || image.length > 3_000_000) return json({ error: "bad_image" }, 400, cors);
  if (!dishes.length) return json({ error: "no_dishes" }, 400, cors);

  const list = dishes
    .filter((d) => typeof d?.id === "string" && typeof d?.name === "string")
    .map((d) => `${d.id}: ${d.name}${d.aliases?.length ? ` (${d.aliases.slice(0, 3).join(", ")})` : ""}`)
    .join("\n");

  const prompt = `You identify Malaysian and Singaporean hawker, mamak, kopitiam and kuih food in a photo.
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
  return json({ isFood: out.isFood !== false, matches }, 200, cors);
});
