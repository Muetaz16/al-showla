import { NextResponse } from "next/server";
import { buildPrompt, detectLang, fallbackReply, fixRefs, getSiteData, productRefs, type AdvisorLang, type ChatMsg } from "@/lib/advisor";

// ── Al-Showla AI agent ────────────────────────────────────────────
// Uses Google Gemini when GEMINI_API_KEY is set; otherwise (or when it is
// unreachable) replies with matching catalog products.

// The configured model is tried twice because a request occasionally hangs while the
// next one answers in a couple of seconds; then other models.
const PRIMARY = process.env.GEMINI_MODEL || "gemini-3.1-flash-lite";
const ATTEMPTS = [PRIMARY, PRIMARY, ...["gemini-3.8-flash", "gemini-3.1-flash-lite", "gemini-2.5-flash"].filter((m) => m !== PRIMARY)];
const HEDGE_AFTER = 5_000; // no answer yet: start the next attempt alongside
const TOTAL_TIMEOUT = 25_000;
const MAX_MESSAGES = 12;
const MAX_CHARS = 2_000;

class BadKey extends Error {}

async function askModel(model: string, key: string, body: string, signal: AbortSignal): Promise<string> {
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body,
    signal,
  });
  if (!res.ok) {
    const detail = `${model} ${res.status} ${(await res.text().catch(() => "")).slice(0, 300)}`;
    throw res.status === 401 || res.status === 403 ? new BadKey(detail) : new Error(detail);
  }
  const data = await res.json();
  const parts: { text?: string; thought?: boolean }[] = data?.candidates?.[0]?.content?.parts ?? [];
  const text = parts.filter((p) => !p.thought).map((p) => p.text || "").join("").trim();
  if (!text) throw new Error(`${model} returned no text`);
  return text;
}

// First answer wins. The next attempt starts when one fails or is slow.
async function callGemini(system: string, messages: ChatMsg[]): Promise<string | null> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  const body = JSON.stringify({
    systemInstruction: { parts: [{ text: system }] },
    contents: messages.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
    generationConfig: { temperature: 0.2, maxOutputTokens: 2048 },
  });
  const stop = new AbortController();
  return new Promise((resolve) => {
    let next = 0, running = 0, done = false;
    let hedge: ReturnType<typeof setTimeout> | undefined;
    const finish = (answer: string | null) => {
      if (done) return;
      done = true;
      clearTimeout(hedge);
      clearTimeout(limit);
      stop.abort();
      resolve(answer);
    };
    const limit = setTimeout(() => finish(null), TOTAL_TIMEOUT);
    const start = () => {
      clearTimeout(hedge);
      if (done) return;
      if (next >= ATTEMPTS.length) { if (!running) finish(null); return; }
      running++;
      hedge = setTimeout(start, HEDGE_AFTER);
      askModel(ATTEMPTS[next++], key, body, stop.signal).then(finish, (e) => {
        running--;
        if (done) return;
        console.error("Gemini attempt failed:", e instanceof Error ? e.message : e);
        if (e instanceof BadKey) finish(null); else start();
      });
    };
    start();
  });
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
    const messages = parseMessages(body?.messages);
    if (!messages.length) return NextResponse.json({ error: "No message" }, { status: 400 });

    const siteLang: AdvisorLang = body?.lang === "en" || body?.lang === "tr" ? body.lang : "ar";
    const lang = detectLang(messages.filter((m) => m.role === "user").at(-1)?.content ?? "", siteLang);

    const site = await getSiteData();
    const answer = await callGemini(buildPrompt(site, messages, lang), messages);
    // Only real product codes may become links.
    const reply = fixRefs(site, answer ?? fallbackReply(site, messages, lang));
    const byId = new Map(site.products.map((p) => [p.id, p]));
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
