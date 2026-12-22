import { askGemini, isGeminiConfigured } from "@/lib/chat/gemini";
import { buildContext } from "@/lib/chat/context";

export const dynamic = "force-dynamic";

/** A question, not an essay. Anything longer is a prompt-stuffing attempt. */
const MAX_QUESTION_LENGTH = 300;

/**
 * How many questions one visitor may ask. In-memory on purpose — a shared
 * store would be real infrastructure for a portfolio. Serverless instances
 * don't share this, so the limit is per instance: enough to stop a visitor
 * burning quota, not a security control.
 */
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const LIMITS = [
  { window: MINUTE, max: 6 },
  { window: HOUR, max: 40 },
];
const asked = new Map<string, number[]>();

/** Seconds until this visitor may ask again; 0 counts the question and lets it through. */
function throttle(key: string) {
  const now = Date.now();
  const times = (asked.get(key) ?? []).filter((time) => now - time < HOUR);

  for (const { window, max } of LIMITS) {
    // The question that has to age out before there is room for another.
    const oldest = times.at(-max);
    if (oldest && now - oldest < window) return Math.ceil((oldest + window - now) / 1000);
  }

  asked.set(key, [...times, now]);
  if (asked.size > 5000) {
    for (const [other, last] of asked) if (now - last[last.length - 1] >= HOUR) asked.delete(other);
  }
  return 0;
}

function clientKey(request: Request) {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "anon";
}

const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  Response.json(body, {
    status,
    headers: { "cache-control": "no-store", ...headers },
  });

export async function POST(request: Request) {
  if (!isGeminiConfigured()) {
    // Not an error: the client falls back to the scripted engine.
    return json({ source: "unavailable", reason: "not_configured" }, 503);
  }

  const wait = throttle(clientKey(request));
  if (wait) {
    return json({ source: "unavailable", reason: "rate_limited" }, 429, {
      "retry-after": String(wait),
    });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Body must be valid JSON." }, 400);
  }

  const question = (body as { question?: unknown })?.question;

  if (typeof question !== "string" || !question.trim()) {
    return json({ error: "`question` is required." }, 422);
  }

  if (question.length > MAX_QUESTION_LENGTH) {
    return json(
      { error: `\`question\` must be at most ${MAX_QUESTION_LENGTH} characters.` },
      422,
    );
  }

  // Context is read server-side rather than accepted from the client, so a
  // caller can't rewrite the facts the model answers from.
  const result = await askGemini(question.trim(), await buildContext());

  return result.ok
    ? json({ source: "gemini", text: result.text })
    : json({ source: "unavailable", reason: result.reason }, 502);
}
