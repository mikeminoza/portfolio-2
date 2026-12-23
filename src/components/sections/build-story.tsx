"use client";

import { Fragment, useEffect, useRef, useState, type CSSProperties } from "react";
import type { Homepage } from "@/lib/content";
import {
  COUNT, EACH, GROUPS, between, clamp, outline, ride, scatter, screen, screenFrame,
  shortWays, table, traffic,
  type Box, type Piece,
} from "@/lib/pieces";
import { toneStyle } from "@/lib/tones";
import styles from "./build-story.module.css";

/** When each change of drawing starts and ends, as parts of the whole scroll. */
const CHANGES = [
  [0.05, 0.3],
  [0.4, 0.6],
  [0.7, 0.92],
] as const;

/** How far from the pointer pieces move aside, and by how much. */
const REACH = 130;
const PUSH = 44;

/** How many laps the requests make over the whole scroll. */
const LAPS = 1.6;

/** Where the requests are, in laps, halfway through a change of drawing. */
const halfway = (change: number) => ((CHANGES[change][0] + CHANGES[change][1]) / 2) * LAPS;

/** The drawing glides to where the scroll is, in about three times this long. */
const GLIDE_MS = 110;

/** A step's words, each knowing how far into the step it is read, from 0 to 1. */
function Words({ text, from = 0, of }: { text: string; from?: number; of: number }) {
  return text.split(" ").map((word, index) => (
    <Fragment key={index}>
      {index > 0 && " "}
      <span style={{ "--place": ((from + index) / of).toFixed(2) } as CSSProperties}>{word}</span>
    </Fragment>
  ));
}

/**
 * Loose pieces in the projects' colours that turn into a table, then requests,
 * then a screen as the page scrolls: his work, front and back. The words tell
 * the same story, so the drawing itself is hidden from screen readers.
 *
 * One more piece leaves the pile and rides a line past the words, a stop for
 * each step, and the words darken at the pace of the scroll.
 *
 * Each colour is one SVG path, redrawn only when something changes. With
 * reduced motion the pieces don't travel; each drawing replaces the last.
 */
export function BuildStory({
  heading,
  steps,
  colors,
}: {
  heading: string;
  steps: Homepage["buildSteps"];
  colors: string[];
}) {
  const story = useRef<HTMLElement>(null);
  const holder = useRef<HTMLDivElement>(null);
  const drawing = useRef<SVGSVGElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const [surface, section, stageBox, sceneBox, text, trackBox] = [
      drawing.current, story.current, holder.current, scene.current, words.current, track.current,
    ];
    if (!surface || !section || !stageBox || !sceneBox || !text || !trackBox) return;
    const [line, trail, rider, ...paths] = surface.querySelectorAll("path");
    const items = [...text.querySelectorAll("li")];
    const frameRect = surface.querySelector("rect")!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    let range = { from: 0, to: 1 };
    let area: Box = { x: 0, y: 0, w: 1, h: 1 };
    let loose: Piece[] = [];
    let rows: Piece[] = [];
    let app: Piece[] = [];
    let order: number[] | null = null;
    let stops: Piece[] = [];
    let frame = 0;
    let drawnAt = 0;
    let resting = true;
    let shown: number | null = null;
    let pointer: { x: number; y: number } | null = null;
    const aside = Array.from({ length: COUNT }, () => ({ x: 0, y: 0 }));

    /** Everything that depends on the size of the window. */
    const measure = () => {
      // Not the drawing's own box: that one is still sliding in at first.
      const stage = stageBox.getBoundingClientRect();
      const inStage = (element: Element): Box => {
        const box = element.getBoundingClientRect();
        return { x: box.x - stage.x, y: box.y - stage.y, w: box.width, h: box.height };
      };

      area = inStage(sceneBox);
      const view = window.innerHeight;
      const { top, height } = section.getBoundingClientRect();
      const begins = top + window.scrollY;
      const from = Math.max(0, begins - view);
      // The stage holds still until the story ends. In a window too short for
      // that it scrolls away, so the last drawing is done while still in view.
      const to =
        height > stage.height + 1 ? begins + height - view : begins + area.y - view * 0.15;
      range = { from, to: Math.max(to, from + view * 0.6) };

      rows = table(area);
      app = screen(area);
      order = null;
      const { x, y, w, h } = screenFrame(area);
      for (const [name, value] of Object.entries({ x, y, width: w, height: h, rx: w * 0.022 })) {
        frameRect.setAttribute(name, value.toFixed(1));
      }

      // Loose, they fill what shows under the introduction, clear of the words.
      const edge = Math.min(stage.width * 0.034, 56);
      const seen = begins < view ? view - begins : stage.height * 0.45;
      loose = scatter({
        x: edge,
        y: 28,
        w: stage.width - edge * 2,
        h: clamp(seen - 72, 130, Math.max(130, inStage(text).y - 84)),
      });

      // The line runs down beside the titles, or across above a single step.
      const lane = inStage(trackBox);
      const size = Math.min(lane.w, lane.h);
      const across = lane.w > lane.h;
      const places = items.map((item, index) => {
        if (across) {
          const part = index / (items.length - 1);
          return { x: lane.x + size / 2 + part * (lane.w - size), y: lane.y + size / 2 };
        }
        const title = item.querySelector("h3")!;
        const middle = parseFloat(getComputedStyle(title).lineHeight) / 2;
        return { x: lane.x + size / 2, y: inStage(title).y + middle };
      });
      const square = { w: size, h: size, round: size * 0.2 };
      const big = size * 1.9;
      stops = [
        {
          x: edge + (stage.width - edge * 2) * 0.23,
          y: loose.reduce((sum, { y }) => sum + y, 0) / COUNT,
          w: big, h: big, turn: -0.5, round: big * 0.16,
        },
        // Half a turn between stops, so it always lands flat.
        ...places.map((place, index) => ({ ...place, ...square, turn: index * Math.PI })),
      ];
      line.setAttribute("d", route(places.at(-1)!));
    };

    /** The line as far as a place on it, with a dot at each stop on the way. */
    const route = (end: { x: number; y: number }) => {
      const [first] = stops.slice(1);
      const dots = stops
        .slice(1)
        .filter(({ x, y }) => x <= end.x + 1 && y <= end.y + 1)
        .map((stop) => outline({ ...stop, w: 7, h: 7, turn: 0, round: 1.5 }));
      return `M${first.x} ${first.y}L${end.x.toFixed(1)} ${end.y.toFixed(1)}${dots.join("")}`;
    };

    const draw = (now: number) => {
      frame = 0;
      const sinceLast = resting ? 16 : Math.min(now - drawnAt, 50);
      drawnAt = now;

      const { top, bottom } = section.getBoundingClientRect();
      if (bottom < 0 || top > window.innerHeight) {
        shown = null;
        resting = true;
        return;
      }

      // A mouse wheel moves the page in steps; the drawing evens them out.
      const still = reduced.matches;
      const goal = clamp((window.scrollY - range.from) / (range.to - range.from));
      const left = still || shown === null ? 0 : (goal - shown) * Math.exp(-sinceLast / GLIDE_MS);
      let busy = Math.abs(left) > 0.0003;
      const scrolled = busy ? goal - left : goal;
      shown = scrolled;
      const current = Math.max(0, CHANGES.findLastIndex(([start]) => scrolled >= start));
      setStep(current);
      const along = still
        ? scrolled && current + 1
        : CHANGES.reduce((sum, [a, b]) => sum + clamp((scrolled - a) / (b - a)), 0);

      const square = ride(stops, along);
      rider.setAttribute("d", outline(square));
      trail.setAttribute("d", along < 1 ? "" : route(square));
      items.forEach((item, index) => {
        // From its own drawing's start until just before the next one's.
        const start = CHANGES[index][0];
        const end = (CHANGES[index + 1]?.[0] ?? 0.98) - 0.03;
        const read = still ? Number(index < along) : clamp((scrolled - start) / (end - start));
        const value = read.toFixed(3);
        if (item.style.getPropertyValue("--read") !== value) item.style.setProperty("--read", value);
      });

      const from = Math.min(Math.floor(along), 2);
      const lap = still ? halfway(1) : scrolled * LAPS;
      // Worked out when first needed, so that loading the page doesn't wait for it.
      if (from) order ??= shortWays(area, rows, app, halfway(1), halfway(2));
      const moving = from && order ? traffic(area, lap, halfway(from), order) : [];
      const drawings = [loose, rows, moving, app];
      const [before, after] = [drawings[from], drawings[from + 1]];

      const stage = pointer && stageBox.getBoundingClientRect();
      const settle = still ? 1 : 1 - Math.exp(-sinceLast / 90);

      for (let group = 0; group < GROUPS; group++) {
        let shape = "";
        for (let index = group * EACH; index < (group + 1) * EACH; index++) {
          const piece = between(before[index], after[index], along - from, index);

          // Out of the pointer's way, and back once it has gone.
          const shift = aside[index];
          let [goalX, goalY] = [0, 0];
          if (stage && pointer && !still) {
            const [dx, dy] = [piece.x - (pointer.x - stage.x), piece.y - (pointer.y - stage.y)];
            const distance = Math.hypot(dx, dy) || 1;
            const force = Math.max(0, 1 - distance / REACH) * PUSH;
            [goalX, goalY] = [(dx / distance) * force, (dy / distance) * force];
          }
          shift.x += (goalX - shift.x) * settle;
          shift.y += (goalY - shift.y) * settle;
          if (Math.abs(goalX - shift.x) + Math.abs(goalY - shift.y) > 0.2) busy = true;

          shape += outline(piece, shift.x, shift.y);
        }
        paths[group].setAttribute("d", shape);
      }

      // The window the last drawing sits in.
      frameRect.style.opacity = String(clamp((along - 2.55) / 0.45));
      surface.dataset.ready = "";
      resting = !busy;
      if (busy) request();
    };

    const request = () => {
      frame ||= requestAnimationFrame(draw);
    };
    const point = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointer = { x: event.clientX, y: event.clientY };
      request();
    };
    const leave = () => {
      pointer = null;
      request();
    };

    // Reports once as soon as it starts, which is what draws the first time.
    const sizes = new ResizeObserver(() => {
      // And once more when the page is left, with nothing there to measure.
      if (!section.isConnected) return;
      measure();
      request();
    });
    for (const element of [stageBox, text, document.body]) sizes.observe(element);
    window.addEventListener("scroll", request, { passive: true });
    reduced.addEventListener("change", request);
    section.addEventListener("pointermove", point);
    section.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      window.removeEventListener("scroll", request);
      reduced.removeEventListener("change", request);
      section.removeEventListener("pointermove", point);
      section.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <section ref={story} aria-labelledby="build-title" className={styles.story}>
      <div ref={holder} className={styles.stage}>
        <svg ref={drawing} aria-hidden className={styles.drawing}>
          <rect className={styles.frame} />
          <path className={styles.line} />
          <path className={styles.trail} />
          <path className={styles.rider} style={toneStyle(colors[0])} />
          {Array.from({ length: GROUPS }, (_, group) => (
            <path
              key={group}
              className={styles.pieces}
              style={toneStyle(colors[group % colors.length])}
            />
          ))}
        </svg>

        <div ref={words} className={styles.words}>
          <h2 id="build-title" className={styles.heading}>
            {heading}
          </h2>
          <div className={styles.guide}>
            <div ref={track} aria-hidden className={styles.track} />
            <ol className={styles.steps}>
              {steps.map(({ title, text = "" }, index) => {
                const before = title.split(" ").length;
                const all = before + text.split(" ").length;
                return (
                  <li key={index} data-now={step === index || undefined}>
                    <h3>
                      <Words text={title} of={all} />
                    </h3>
                    {text && (
                      <p>
                        <Words text={text} from={before} of={all} />
                      </p>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
        <div ref={scene} aria-hidden className={styles.scene} />
      </div>
    </section>
  );
}
