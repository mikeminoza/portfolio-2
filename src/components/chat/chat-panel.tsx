"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { ChatBubble, type ChatMessage } from "@/components/chat/chat-message";
import { Monogram } from "@/components/layout/monogram";
import type { AskFn } from "@/components/panels/panels-provider";
import { useStage } from "@/components/stage/stage-provider";
import { Icon } from "@/components/ui/icons";
import { useEscapeKey } from "@/hooks/use-escape-key";
import {
  ask as askAssistant,
  type AnswerSource,
  type ChatContext,
} from "@/lib/chat";
import { ease } from "@/lib/motion";
import { toneStyle } from "@/lib/tones";
import { cn } from "@/lib/utils";
import { Z } from "@/lib/z-layers";

/** "40 seconds", "12 minutes". */
function duration(seconds: number) {
  const [count, unit] = seconds < 90 ? [seconds, "second"] : [Math.ceil(seconds / 60), "minute"];
  return `${count} ${unit}${count === 1 ? "" : "s"}`;
}

/**
 * Assistant panel.
 *
 * Answers come from Gemini, grounded server-side in the same content the page
 * renders, and fall back to the scripted engine when the API is unconfigured,
 * out of quota or failing. The header states which one answered rather than
 * letting the visitor assume.
 *
 * PanelsProvider owns the open state and can send an opening question. The
 * header takes the colour of the project on screen, and while there is one,
 * questions about it are offered above the input.
 *
 * One question at a time: nothing can be sent while an answer is on its way,
 * nor while the server's limit on questions runs down.
 */
export function ChatPanel({
  context,
  greeting,
  open,
  onClose,
  registerAsk,
}: {
  context: ChatContext;
  greeting: string;
  open: boolean;
  onClose: () => void;
  registerAsk?: (ask: AskFn | null) => void;
}) {
  const [draft, setDraft] = useState("");
  const [thinking, setThinking] = useState(false);
  /** Seconds until the server takes another question. */
  const [wait, setWait] = useState(0);
  const paused = thinking || wait > 0;
  /** The question holding things up, or "". A ref: two quick clicks land before a render. */
  const asking = useRef("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  /** Which engine answered last — the header says so rather than guessing. */
  const [source, setSource] = useState<AnswerSource | null>(null);

  const { project, projects } = useStage();
  const tone = (project ?? projects[0])?.color;
  const firstName = context.profile.name.split(" ")[0];

  const nextId = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const logRef = useRef<HTMLDivElement>(null);

  useEscapeKey(open, onClose);

  const push = useCallback((message: Omit<ChatMessage, "id">) => {
    setMessages((prev) => [...prev, { ...message, id: nextId.current++ }]);
  }, []);

  const ask = useCallback(
    async (question: string) => {
      const trimmed = question.trim();
      if (!trimmed) return;
      if (asking.current) {
        // A different one, asked from the page meanwhile, waits in the box.
        if (trimmed !== asking.current) setDraft(trimmed);
        return;
      }

      asking.current = trimmed;
      push({ from: "visitor", text: trimmed });
      setDraft("");
      setThinking(true);

      let retryIn = 0;
      try {
        const reply = await askAssistant(trimmed, context);
        if ("retryIn" in reply) {
          retryIn = reply.retryIn;
          push({
            from: "site",
            text: `That’s a lot of questions at once. You can ask again in ${duration(retryIn)}.`,
          });
          setDraft((typed) => typed || trimmed);
          return;
        }
        setSource(reply.source);
        push({
          from: "site",
          text: reply.text,
          suggestions: reply.suggestions,
        });
      } finally {
        if (!retryIn) asking.current = "";
        setWait(retryIn);
        setThinking(false);
      }
    },
    [context, push],
  );

  useEffect(() => {
    if (!wait) return;
    const timer = setTimeout(() => {
      if (wait === 1) asking.current = "";
      setWait(wait - 1);
    }, 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  // Greet once, on first open rather than on mount — nothing should happen
  // before the visitor asks. A ref rather than `messages.length`, because a
  // question asked from outside can land before the greeting would.
  const greeted = useRef(false);
  const greet = useCallback(() => {
    if (greeted.current) return;
    greeted.current = true;
    push({
      from: "site",
      text: greeting,
      suggestions: context.questions,
    });
  }, [push, greeting, context.questions]);

  useEffect(() => {
    if (open) greet();
  }, [open, greet]);

  // Greet first when opening this panel with a question.
  useEffect(() => {
    registerAsk?.((question) => {
      greet();
      void ask(question);
    });
    return () => registerAsk?.(null);
  }, [registerAsk, greet, ask]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  /*
   * Keep the newest message in view — including on reopen. Closing unmounts
   * the panel, so the log remounts at scrollTop 0 with `messages` unchanged;
   * without `open` in the deps the effect never fires and the visitor lands
   * back at the start of the conversation.
   */
  useEffect(() => {
    if (!open) return;
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [open, messages, thinking]);

  return (
    <AnimatePresence>
      {open && (
        <m.div
          key="assistant-panel"
          data-chat-panel
          role="dialog"
          aria-label="Ask about this portfolio"
          initial={{ opacity: 0, y: 12, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.98 }}
          transition={{ duration: 0.22, ease }}
          style={{ transformOrigin: "bottom right" }}
          className={cn(
            "fixed right-3 bottom-3 flex h-[min(38rem,calc(100dvh-6.5rem))] w-[min(25rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-3xl border border-border bg-background shadow-2xl md:right-5 md:bottom-5",
            Z.assistant,
          )}
        >
          <header
            className="tone flex shrink-0 items-center gap-3 px-4 py-3.5 transition-colors duration-500"
            style={tone ? toneStyle(tone) : undefined}
          >
            <Monogram className="h-5 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold tracking-[-0.02em]">Ask about {firstName}</p>
              {/*
                The AI label has to follow what actually answered. Calling a
                scripted fallback "AI" would be a lie to the visitor, so the
                fallback says the AI is unavailable instead.
              */}
              <p className="text-[0.8125rem] leading-snug">
                {wait
                  ? `You can ask again in ${duration(wait)}`
                  : source === "scripted"
                    ? "AI unavailable, using this site’s content"
                    : "AI answers from this site’s content"}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close assistant"
              className="grid size-10 shrink-0 place-items-center rounded-full transition-colors hover:bg-(--ink)/12"
            >
              <Icon name="close" className="size-[1.1rem]" />
            </button>
          </header>

          {/* Lenis cancels wheel events at the root, so this log needs an
              explicit opt-out to scroll. Same reason as the project modal. */}
          <div
            ref={logRef}
            data-lenis-prevent
            role="log"
            aria-live="polite"
            className="scroll-slim min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4"
          >
            {messages.map((message) => (
              <ChatBubble
                key={message.id}
                message={message}
                disabled={paused}
                onAsk={(q) => void ask(q)}
              />
            ))}
            {thinking && <TypingDots />}
          </div>

          {project && (
            <ul
              aria-label={`Questions about ${project.title}`}
              className="flex shrink-0 flex-wrap gap-1.5 border-t border-border px-3 pt-3"
            >
              {[`Tell me about ${project.title}`, `What was ${project.title} built with?`].map(
                (question) => (
                  <li key={question}>
                    <button
                      type="button"
                      disabled={paused}
                      onClick={() => void ask(question)}
                      className="flex min-h-8 items-center gap-1.5 rounded-full border border-border px-3 text-[0.8125rem] font-medium transition-[border-color,opacity] enabled:hover:border-foreground disabled:opacity-50"
                    >
                      <span className="swatch" style={toneStyle(project.color)} />
                      {question}
                    </button>
                  </li>
                ),
              )}
            </ul>
          )}

          <form
            onSubmit={(event) => {
              event.preventDefault();
              void ask(draft);
            }}
            className={cn("flex shrink-0 items-center gap-2 p-3", !project && "border-t border-border")}
          >
            <input
              ref={inputRef}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Ask a question"
              aria-label="Your question"
              autoComplete="off"
              maxLength={200}
              className="h-11 min-w-0 flex-1 rounded-full border border-muted/60 bg-background px-4 text-base text-foreground outline-none placeholder:text-muted focus:border-foreground"
            />
            <button
              type="submit"
              aria-label="Send"
              disabled={paused || !draft.trim()}
              className="grid size-11 shrink-0 place-items-center rounded-full bg-foreground text-background transition-[scale,opacity] enabled:hover:scale-105 enabled:active:scale-95 disabled:opacity-40"
            >
              <Icon name="up" className="size-[1.1rem]" />
            </button>
          </form>
        </m.div>
      )}
    </AnimatePresence>
  );
}

function TypingDots() {
  return (
    <p className="label text-muted" aria-hidden>
      <span className="inline-flex gap-1">
        {[0, 1, 2].map((i) => (
          <m.span
            key={i}
            className="size-1 rounded-full bg-accent"
            animate={{ opacity: [0.25, 1, 0.25] }}
            transition={{ duration: 1.1, repeat: Infinity, delay: i * 0.15 }}
          />
        ))}
      </span>
    </p>
  );
}
