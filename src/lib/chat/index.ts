import {
  answer as scriptedAnswer,
  type ChatAnswer,
  type ChatContext,
} from "@/lib/chat/engine";

export type { ChatAnswer, ChatContext } from "@/lib/chat/engine";

export type AnswerSource = "gemini" | "scripted";

export type Reply = ChatAnswer & { source: AnswerSource };

/** Too many questions: seconds until the next one is taken. */
export type Limited = { retryIn: number };

/**
 * Asks Gemini, falling back to the scripted engine.
 *
 * The fallback is not decoration: it runs with no key, no network and no
 * cost, so an unconfigured deploy, an exhausted quota or a failed request
 * still leaves the visitor with a working assistant rather than an error.
 */
export async function ask(
  question: string,
  context: ChatContext,
): Promise<Reply | Limited> {
  const scripted = (): Reply => ({
    ...scriptedAnswer(question, context),
    source: "scripted",
  });

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ question }),
    });

    // Said out loud rather than answered from the script, or it is no limit.
    if (response.status === 429) {
      return { retryIn: Number(response.headers.get("retry-after")) || 60 };
    }
    if (!response.ok) return scripted();

    const payload: unknown = await response.json();
    const text = (payload as { text?: unknown })?.text;

    if (typeof text !== "string" || !text.trim()) return scripted();

    return {
      text: text.trim(),
      // Follow-ups still come from the scripted engine: they are derived from
      // real content, so they can't point at something that doesn't exist.
      suggestions: scriptedAnswer(question, context).suggestions,
      source: "gemini",
    };
  } catch {
    // Leaving the page cuts the request off too, and must not count as a
    // failure: by the end of this wait, that page and this code are gone.
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return scripted();
  }
}
