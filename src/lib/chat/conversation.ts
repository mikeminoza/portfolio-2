import { useSyncExternalStore } from "react";
import type { AnswerSource } from "@/lib/chat";

export type ChatMessage = {
  from: "visitor" | "site";
  text: string;
  suggestions?: string[];
};

type Conversation = {
  open: boolean;
  messages: ChatMessage[];
  /** Which engine answered last: the header says so rather than guessing. */
  source: AnswerSource | null;
  /** Typed, but not sent. */
  draft: string;
  /** The question being answered, or "". */
  asking: string;
  /** When the server takes another question, once its limit is reached. */
  freeAt: number;
  /** Seconds until then. */
  wait: number;
};

const EMPTY: Conversation = {
  open: false,
  messages: [],
  source: null,
  draft: "",
  asking: "",
  freeAt: 0,
  wait: 0,
};

/** Raise the number when `Conversation` changes shape, so an old one is left alone. */
const KEY = "conversation-1";

/**
 * One conversation for the whole visit.
 *
 * Every page draws its own assistant, so the conversation lives out here: it
 * carries on from page to page, and an answer still on its way lands on the
 * next one. `sessionStorage` brings it back after a reload, and the browser
 * throws it away with the tab. Where storage is blocked, only a reload ends it.
 */
let conversation = EMPTY;
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

export const getConversation = () => conversation;

export function update(change: Partial<Conversation>) {
  conversation = { ...conversation, ...change };
  try {
    sessionStorage.setItem(KEY, JSON.stringify(conversation));
  } catch {
    // Blocked or full: it still lasts until a reload.
  }
  for (const listener of listeners) listener();
}

export function say(message: ChatMessage) {
  update({ messages: [...conversation.messages, message] });
}

function countDown() {
  clearTimeout(timer);
  const wait = Math.max(0, Math.ceil((conversation.freeAt - Date.now()) / 1000));
  update({ wait });
  if (wait) timer = setTimeout(countDown, 1000);
}

/** Takes no question for this many seconds. */
export function pause(seconds: number) {
  conversation = { ...conversation, freeAt: Date.now() + seconds * 1000 };
  countDown();
}

function restore() {
  let saved: Conversation | null = null;
  try {
    saved = JSON.parse(sessionStorage.getItem(KEY) ?? "null");
  } catch {
    // Blocked: there is nothing to bring back.
  }
  if (!saved) return;

  conversation = { ...EMPTY, ...saved };
  if (saved.asking) {
    // The reload cut its answer off, so the question goes back in the box.
    conversation.messages = saved.messages.slice(0, -1);
    conversation.draft = saved.draft || saved.asking;
    conversation.asking = "";
  }
  countDown();
}

if (typeof window !== "undefined") {
  restore();
  // "Back" can bring up a page as it was left, before what was said since.
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) restore();
  });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const useConversation = () =>
  useSyncExternalStore(subscribe, getConversation, () => EMPTY);

export const useChatOpen = () =>
  useSyncExternalStore(
    subscribe,
    () => conversation.open,
    () => false,
  );
