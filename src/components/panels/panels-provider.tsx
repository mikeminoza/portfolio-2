"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";

export type Panel = "chat" | "challenge";

/** The assistant's own ask function, as it registers itself. */
export type AskFn = (question: string) => void;

type PanelsValue = {
  openPanel: Panel | null;
  /** Opens the assistant; a non-blank question is asked straight away. */
  openChat: (question?: string) => void;
  openChallenge: () => void;
  close: () => void;
  /** The assistant panel registers how to ask it something; `null` on unmount. */
  registerAsk: (ask: AskFn | null) => void;
};

const PanelsContext = createContext<PanelsValue | null>(null);

/**
 * Opening the editor closes the assistant so focus stays in one place.
 *
 * Asking from outside is an event, not state: the assistant registers its
 * ask function here and `openChat(question)` calls it in the same click. Its
 * code loads on first open, so a question asked before then waits for it.
 */
export function PanelsProvider({ children }: { children: React.ReactNode }) {
  const [openPanel, setOpenPanel] = useState<Panel | null>(null);
  const askRef = useRef<AskFn | null>(null);
  const waitingRef = useRef<string | null>(null);
  /** What opened the assistant, so closing it gives focus back. */
  const openerRef = useRef<Element | null>(null);

  const registerAsk = useCallback((ask: AskFn | null) => {
    askRef.current = ask;
    const question = waitingRef.current;
    if (!ask || !question) return;
    waitingRef.current = null;
    ask(question);
  }, []);

  const openChat = useCallback((question?: string) => {
    openerRef.current = document.activeElement;
    setOpenPanel("chat");
    const text = question?.trim();
    if (!text) return;
    if (askRef.current) askRef.current(text);
    else waitingRef.current = text;
  }, []);

  const openChallenge = useCallback(() => setOpenPanel("challenge"), []);

  const close = useCallback(() => {
    setOpenPanel(null);
    const opener = openerRef.current;
    openerRef.current = null;
    // Next frame: the launcher is inert until the panel has gone.
    requestAnimationFrame(() => {
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true });
    });
  }, []);

  const value = useMemo(
    () => ({ openPanel, openChat, openChallenge, close, registerAsk }),
    [openPanel, openChat, openChallenge, close, registerAsk],
  );

  return <PanelsContext.Provider value={value}>{children}</PanelsContext.Provider>;
}

export function usePanels(): PanelsValue {
  const value = useContext(PanelsContext);
  if (!value) throw new Error("usePanels must be used inside <PanelsProvider>");
  return value;
}
