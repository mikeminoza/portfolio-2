"use client";

import { useId, useRef, useState } from "react";
import { useLenis } from "lenis/react";
import { ResumePages } from "@/components/resume/resume-pages";
import { Icon } from "@/components/ui/icons";
import styles from "./resume-button.module.css";

/** Opens the uploaded résumé over the page, to read, open or keep. */
export function ResumeButton({
  url,
  name,
  className,
  children,
}: {
  url: string;
  /** Whose it is; names the downloaded file. */
  name: string;
  className?: string;
  children: React.ReactNode;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const pressedOutside = useRef(false);
  const titleId = useId();
  const lenis = useLenis();
  /** Stays on after closing, so the pages don't vanish on the way out. */
  const [used, setUsed] = useState(false);

  const fileName = `${name.normalize("NFD").replace(/\p{M}/gu, "").replace(/\W+/g, "-")}-Resume.pdf`;

  const open = () => {
    setUsed(true);
    // Lenis scrolls the page itself, so a modal alone doesn't hold it still.
    lenis?.stop();
    dialogRef.current?.showModal();
    closeRef.current?.focus();
  };

  return (
    <>
      <button type="button" onClick={open} aria-haspopup="dialog" className={className}>
        {children}
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        closedby="any"
        onClose={() => lenis?.start()}
        // Safari has no `closedby`. Both the press and the release must be outside.
        onPointerDown={(event) => {
          pressedOutside.current = event.target === event.currentTarget;
        }}
        onClick={(event) => {
          if (pressedOutside.current && event.target === event.currentTarget) {
            event.currentTarget.close();
          }
        }}
        className={styles.viewer}
      >
        <header className="flex shrink-0 items-center gap-x-3 border-b py-3 pr-3 pl-4 sm:gap-x-5 sm:pl-6">
          <h2 id={titleId} className="mr-auto text-lg font-semibold tracking-[-0.01em]">
            Résumé
          </h2>
          <a href={url} target="_blank" rel="noreferrer" className="text-link py-2">
            Open
            <Icon name="upRight" className="size-[0.8em]" />
          </a>
          <a href={`${url}?dl=${fileName}`} className="text-link py-2">
            Download
            <Icon name="down" className="size-[0.8em]" />
          </a>
          <button
            ref={closeRef}
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close"
            className="grid size-11 shrink-0 place-items-center rounded-full border transition-colors hover:border-foreground"
          >
            <Icon name="close" className="size-4" />
          </button>
        </header>
        <div
          data-lenis-prevent
          className="scroll-slim min-h-0 flex-1 overflow-y-auto overscroll-contain bg-foreground/6 p-3 sm:p-6"
        >
          {used && <ResumePages url={url} />}
        </div>
      </dialog>
    </>
  );
}
