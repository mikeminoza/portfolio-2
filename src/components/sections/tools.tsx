"use client";

import { useState } from "react";
import { AnimatePresence, LazyMotion } from "motion/react";
import * as m from "motion/react-m";
import { ToolLogo } from "@/components/ui/tool-logo";
import { ease } from "@/lib/motion";
import { toneStyle } from "@/lib/tones";
import type { ToolGroup } from "@/lib/tools";
import styles from "./tools.module.css";

const FILTERS = [
  { value: "all", label: "Everything" },
  { value: "professional", label: "Professional" },
  { value: "personal", label: "Personal" },
] as const;

type Filter = (typeof FILTERS)[number]["value"];

/** Once the section is a screen away, so the filter is ready by the time it shows. */
const loadLayout = () =>
  new Promise<void>((resolve) => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some(({ isIntersecting }) => isIntersecting)) return;
        observer.disconnect();
        resolve();
      },
      { rootMargin: "100%" },
    );
    observer.observe(document.getElementById("tools")!);
  })
    .then(() => import("@/lib/motion-features"))
    .then((module) => module.loadLayout());

/**
 * Everything he works with, each logo on its brand's colour. Pointing at one
 * grows that colour until it fills the card, as the project list does. The
 * filter uses the same two words as the project badges.
 */
export function Tools({ heading, groups }: { heading: string; groups: ToolGroup[] }) {
  const [filter, setFilter] = useState<Filter>("all");

  const visible = groups
    .map((group) => ({
      ...group,
      tools: group.tools.filter(({ kinds }) => filter === "all" || kinds.includes(filter)),
      others: group.others.filter(({ kinds }) => filter === "all" || kinds.includes(filter)),
    }))
    .filter(({ tools, others }) => tools.length || others.length);

  return (
    <LazyMotion features={loadLayout}>
      <section id="tools" data-section aria-labelledby="tools-title" className="wrap-page page-section">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <h2 id="tools-title" className="section-heading">
            {heading}
          </h2>

          <div role="group" aria-label="Show tools from" className={styles.filters}>
            {FILTERS.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                aria-pressed={filter === value}
                onClick={() => setFilter(value)}
              >
                {filter === value && (
                  <m.span
                    layoutId="tool-filter"
                    className={styles.chosen}
                    transition={{ type: "spring", stiffness: 420, damping: 36 }}
                  />
                )}
                <span className="relative">{label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-12 md:mt-16">
          {visible.map(({ title, tools, others }) => (
            <div key={title} className={`split ${styles.group}`}>
              <h3 className="text-xl font-medium tracking-[-0.03em]">{title}</h3>
              <div>
                {tools.length > 0 && (
                  <ul className={styles.grid}>
                    <AnimatePresence mode="popLayout" initial={false}>
                      {tools.map((tool) => (
                        <m.li
                          key={tool.name}
                          layout
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          transition={{ duration: 0.35, ease }}
                          className={styles.tool}
                          style={toneStyle(tool.logo.color)}
                        >
                          <span className={styles.chip}>
                            <ToolLogo logo={tool.logo} className={styles.logo} />
                          </span>
                          <span className={styles.name}>{tool.name}</span>
                        </m.li>
                      ))}
                    </AnimatePresence>
                  </ul>
                )}
                {others.length > 0 && (
                  <p className="text-pretty text-lg text-muted not-first:mt-5">
                    {tools.length > 0 && "Also "}
                    {others.map(({ name }) => name).join(", ")}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </LazyMotion>
  );
}
