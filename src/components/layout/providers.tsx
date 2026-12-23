"use client";

import { ThemeProvider } from "next-themes";
import { ReactLenis } from "lenis/react";
import { LazyMotion, MotionConfig, useReducedMotion } from "motion/react";

/** Once the page has loaded, or sooner if the visitor starts using it. */
const settled = () =>
  new Promise<void>((resolve) => {
    if (document.readyState === "complete") return resolve();
    for (const event of ["load", "pointerdown", "keydown"]) {
      window.addEventListener(event, () => resolve(), { once: true });
    }
  });

const loadFeatures = () =>
  settled()
    .then(() => import("@/lib/motion-features"))
    .then((module) => module.default);

function SmoothScroll({ children }: { children: React.ReactNode }) {
  const reduced = useReducedMotion();
  if (reduced) return <>{children}</>;

  return (
    <ReactLenis
      root
      /*
        `lerp`: each frame covers a small part of what is left, so turning the
        wheel again adds to the movement. With a duration every notch started
        a new ease, and the page surged and slowed once a notch.
        `anchors`: in-page links (the header nav) scroll through Lenis.
        Left to the browser, a link clicked while Lenis was still easing out
        of a wheel scroll jumped, then got pulled straight back to where the
        easing was headed. Lenis honours `scroll-margin-top` on the target.
        A jump keeps a duration, so a long one takes no longer than a short one.
        `stopInertiaOnNavigate`: the same, for links to another page.
      */
      options={{
        autoRaf: true,
        lerp: 0.075,
        smoothWheel: true,
        anchors: { duration: 0.9 },
        stopInertiaOnNavigate: true,
      }}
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
      {/* Not `strict`: Studio is inside this too, and brings its own Motion. */}
      <LazyMotion features={loadFeatures}>
        <MotionConfig reducedMotion="user">
          <SmoothScroll>{children}</SmoothScroll>
        </MotionConfig>
      </LazyMotion>
    </ThemeProvider>
  );
}
