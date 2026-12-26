import { NextResponse } from "next/server";
import { buildPrompt, fallbackReply, getSiteData, productRefs, type AdvisorLang, type ChatMsg } from "@/lib/advisor";

// ── Al-Showla AI agent ────────────────────────────────────────────
// Uses Google Gemini when GEMINI_API_KEY is set; otherwise (or when it is
// unreachable) replies with matching catalog products.

// Try the configured model first, then widely available ones.
const MODELS = [...new Set([
  process.env.GEMINI_MODEL || "gemini-3.1-flash-lite",
  "gemini-2.5-flash",
  "gemini-2.0-flash",
])];
const MODEL_TIMEOUT = 15_000;
const TOTAL_TIMEOUT = 28_000;
const MAX_MESSAGES = 12;
const MAX_CHARS = 2_000;

async function callGemini(system: string, messages: ChatMsg[]): Promise<string | null> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  const body = JSON.stringify({
    systemInstruction: { parts: [{ text: system }] },
    contents: messages.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
    generationConfig: { temperature: 0.2, maxOutputTokens: 2048 },
  });
  const deadline = Date.now() + TOTAL_TIMEOUT;
  for (const model of MODELS) {
    const left = deadline - Date.now();
    if (left < 2_000) break;
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body,
        signal: AbortSignal.timeout(Math.min(MODEL_TIMEOUT, left)),
      });
      if (!res.ok) {
        console.error("Gemini error", model, res.status, (await res.text().catch(() => "")).slice(0, 500));
        if (res.status === 401 || res.status === 403) return null; // bad key: no other model will work
        continue;
      }
      const data = await res.json();
      const parts: { text?: string; thought?: boolean }[] = data?.candidates?.[0]?.content?.parts ?? [];
      const text = parts.filter((p) => !p.thought).map((p) => p.text || "").join("").trim();
      if (text) return text;
    } catch (e) {
      console.error("Gemini request failed", model, e);
    }
  }
  return null;
}

function parseMessages(raw: unknown): ChatMsg[] {
  if (!Array.isArray(raw)) return [];
  const list = raw
    .filter((m) => typeof m?.content === "string" && m.content.trim())
    .map((m): ChatMsg => ({ role: m.role === "assistant" ? "assistant" : "user", content: m.content.slice(0, MAX_CHARS) }))
    .slice(-MAX_MESSAGES);
  // Gemini needs the conversation to open with a user turn.
  const first = list.findIndex((m) => m.role === "user");
  return first < 0 ? [] : list.slice(first);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const lang: AdvisorLang = body?.lang === "en" || body?.lang === "tr" ? body.lang : "ar";
    const messages = parseMessages(body?.messages);
    if (!messages.length) return NextResponse.json({ error: "No message" }, { status: 400 });

    const site = await getSiteData();
    const answer = await callGemini(buildPrompt(site, messages, lang), messages);
    const raw = answer ?? fallbackReply(site, messages, lang);

    // Only real product codes may become links; drop any the model made up.
    const byId = new Map(site.products.map((p) => [p.id, p]));
    const reply = raw.replace(/ ?\[([a-z0-9]+(?:-[a-z0-9]+)+)\](?!\()/gi, (m, id) => (byId.has(id) ? m : ""));
    const products = [...new Set(productRefs(reply))].flatMap((id) => {
      const p = byId.get(id);
      return p ? [{ id, nameAr: p.nameAr, nameEn: p.nameEn }] : [];
    });
    return NextResponse.json({ reply, products, aiEnabled: answer !== null });
  } catch (e) {
    console.error("advisor route error", e);
    return NextResponse.json({ reply: "حدث خطأ. حاول مرة أخرى. / An error occurred, please try again.", products: [], aiEnabled: false });
  }
}
