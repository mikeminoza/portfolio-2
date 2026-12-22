"use client";

import { ThemeProvider } from "next-themes";
import { ReactLenis } from "lenis/react";
import { MotionConfig, useReducedMotion } from "motion/react";

function SmoothScroll({ children }: { children: React.ReactNode }) {
  const reduced = useReducedMotion();
  if (reduced) return <>{children}</>;

  return (
    <ReactLenis
      root
      /*
        `anchors`: in-page links (the header nav) scroll through Lenis.
        Left to the browser, a link clicked while Lenis was still easing out
        of a wheel scroll jumped, then got pulled straight back to where the
        easing was headed. Lenis honours `scroll-margin-top` on the target.
        `stopInertiaOnNavigate`: the same, for links to another page.
      */
      options={{ autoRaf: true, duration: 0.9, smoothWheel: true, anchors: true, stopInertiaOnNavigate: true }}
    >
      {children}
    </ReactLenis>
  );
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="light"
      enableSystem={false}
      disableTransitionOnChange
    >
      {/*
        "user": under reduced motion Motion skips transform animations but
        keeps fades. That lets components render one tree for everyone —
        the same markup on the server and on the client's first render — and
        still never move anything for visitors who asked it not to.
      */}
      <MotionConfig reducedMotion="user">
        <SmoothScroll>{children}</SmoothScroll>
      </MotionConfig>
    </ThemeProvider>
  );
}
