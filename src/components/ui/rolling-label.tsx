"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, useIsPresent, type Variants } from "motion/react";
import * as m from "motion/react-m";
import { ease } from "@/lib/motion";
import { cn } from "@/lib/utils";
import styles from "./rolling-label.module.css";

const roll: Variants = {
  before: (direction: number) => ({ y: `${direction * 100}%`, opacity: 0 }),
  rest: { y: "0%", opacity: 1 },
  after: (direction: number) => ({ y: `${direction * -100}%`, opacity: 0 }),
};

/**
 * One line of text that rolls over to the next like a counter, and eases to
 * its width. Change `id` to roll. `direction` is 1 when the visitor is moving
 * down the page and -1 when moving up, so the text travels the way they do.
 */
export function RollingLabel({
  id,
  direction,
  className,
  children,
}: {
  id: string;
  direction: 1 | -1;
  /** Styles each line. */
  className?: string;
  children: React.ReactNode;
}) {
  const [box, setBox] = useState<{ width: number; shrinking: boolean }>();

  const resize = (width: number) =>
    setBox((last) =>
      last?.width === width ? last : { width, shrinking: width < (last?.width ?? 0) },
    );

  return (
    <span
      className={styles.window}
      style={{ width: box?.width }}
      data-shrinking={box?.shrinking || undefined}
    >
      <AnimatePresence initial={false} custom={direction}>
        <m.span
          key={id}
          custom={direction}
          variants={roll}
          initial="before"
          animate="rest"
          exit="after"
          transition={{ y: { duration: 0.5, ease }, opacity: { duration: 0.25 } }}
          className={styles.line}
        >
          <Measured onWidth={resize} className={className}>
            {children}
          </Measured>
        </m.span>
      </AnimatePresence>
    </span>
  );
}

/** Reports its width, on arrival and when a font loads, until it is on its way out. */
function Measured({
  onWidth,
  className,
  children,
}: {
  onWidth: (width: number) => void;
  className?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const report = useRef(onWidth);
  const present = useIsPresent();

  useEffect(() => {
    report.current = onWidth;
  });

  useEffect(() => {
    if (!present || !ref.current) return;
    const observer = new ResizeObserver(([entry]) =>
      report.current(Math.ceil(entry.borderBoxSize[0].inlineSize)),
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [present]);

  return (
    <span ref={ref} className={cn("inline-flex", className)}>
      {children}
    </span>
  );
}
