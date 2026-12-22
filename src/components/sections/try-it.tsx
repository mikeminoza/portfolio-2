"use client";

import { useState } from "react";
import { loadChallenge, loadChat } from "@/components/panels/load-panels";
import { usePanels } from "@/components/panels/panels-provider";
import { Icon } from "@/components/ui/icons";
import type { Homepage } from "@/lib/content";

/**
 * The two things a visitor can use rather than read. Asking opens the
 * assistant with the question already sent, so there is one conversation.
 */
export function TryIt({
  heading,
  words,
}: {
  heading: string;
  words: Pick<
    Homepage,
    | "askHeading"
    | "askText"
    | "challengeHeading"
    | "challengeText"
    | "challengeButton"
    | "questions"
  >;
}) {
  const { openChat, openChallenge } = usePanels();
  const [draft, setDraft] = useState("");

  return (
    <section id="ask" data-section aria-labelledby="ask-title" className="wrap-page page-section split">
      <h2 id="ask-title" className="section-heading">
        {heading}
      </h2>

      <div>
        <div data-reveal className="border-b pb-10">
          <h3 className="text-[clamp(1.5rem,2.2vw,2.25rem)] leading-tight font-medium tracking-[-0.04em]">
            {words.askHeading}
          </h3>
          <p className="mt-2 max-w-[54ch] text-lg text-muted">
            {words.askText}
          </p>
          <form
            onFocus={loadChat}
            onSubmit={(event) => {
              event.preventDefault();
              const question = draft.trim();
              if (!question) return;
              openChat(question);
              setDraft("");
            }}
            className="mt-6 flex max-w-2xl items-center gap-2 rounded-full border border-muted/60 p-1.5 pl-5 transition-colors focus-within:border-foreground"
          >
            <input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              maxLength={200}
              placeholder="Type a question"
              aria-label="Your question"
              autoComplete="off"
              className="h-11 min-w-0 flex-1 bg-transparent text-lg outline-none placeholder:text-muted"
            />
            <button
              type="submit"
              className="h-11 shrink-0 rounded-full bg-foreground px-6 font-medium text-background transition-[scale] hover:scale-[1.03] active:scale-[0.98]"
            >
              Ask
            </button>
          </form>
          <ul className="mt-4 flex flex-wrap gap-2" aria-label="Questions to start with">
            {words.questions.map((question) => (
              <li key={question}>
                <button
                  type="button"
                  onClick={() => openChat(question)}
                  onPointerEnter={loadChat}
                  onFocus={loadChat}
                  className="min-h-10 rounded-full border border-border px-4 text-[0.9375rem] transition-colors hover:border-foreground"
                >
                  {question}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div data-reveal className="pt-10">
          <h3 className="text-[clamp(1.5rem,2.2vw,2.25rem)] leading-tight font-medium tracking-[-0.04em]">
            {words.challengeHeading}
          </h3>
          <p className="mt-2 max-w-[54ch] text-lg text-muted">
            {words.challengeText}
          </p>
          <button
            type="button"
            onClick={openChallenge}
            onPointerEnter={loadChallenge}
            onFocus={loadChallenge}
            aria-haspopup="dialog"
            className="mt-6 inline-flex h-12 items-center gap-3 rounded-full border-[1.5px] border-foreground px-6 font-medium transition-[scale] hover:scale-[1.03] active:scale-[0.98]"
          >
            <Icon name="code" className="size-5" />
            {words.challengeButton}
          </button>
        </div>
      </div>
    </section>
  );
}
