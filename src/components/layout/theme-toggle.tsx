"use client";

import { useRef } from "react";
import { flushSync } from "react-dom";
import { useTheme } from "next-themes";
import styles from "./theme-toggle.module.css";

/**
 * Light and dark switch.
 *
 * The icon and its label follow the `dark` class in CSS, so the server markup
 * is already right for either theme and nothing waits for hydration.
 */
export function ThemeToggle() {
  const { setTheme } = useTheme();
  const button = useRef<HTMLButtonElement>(null);

  const change = () => {
    const root = document.documentElement;
    const next = root.classList.contains("dark") ? "light" : "dark";

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || still || !button.current) {
      setTheme(next);
      return;
    }

    const { left, top, width, height } = button.current.getBoundingClientRect();
    const x = left + width / 2;
    const y = top + height / 2;
    const reach = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    root.style.setProperty("--switch-x", `${x}px`);
    root.style.setProperty("--switch-y", `${y}px`);
    root.style.setProperty("--switch-r", `${reach}px`);
    root.dataset.themeSwitch = "";

    const transition = document.startViewTransition(() => {
      flushSync(() => setTheme(next));
      // next-themes applies the class in an effect. The browser photographs
      // the page as soon as this callback returns, so it has to be there now.
      root.classList.toggle("dark", next === "dark");
      root.style.colorScheme = next;
    });

    void transition.finished.finally(() => {
      delete root.dataset.themeSwitch;
    });
  };

  return (
    <button ref={button} type="button" onClick={change} className={styles.toggle}>
      <span className="sr-only dark:hidden">Switch to dark theme</span>
      <span className="hidden dark:sr-only dark:block">Switch to light theme</span>
      <svg aria-hidden viewBox="0 0 24 24" className={styles.icon}>
        <mask id="theme-moon">
          <rect width="24" height="24" fill="#fff" />
          <circle className={styles.bite} cx="12" cy="12" r="7" fill="#000" />
        </mask>
        <circle className={styles.disc} cx="12" cy="12" r="9" mask="url(#theme-moon)" fill="currentColor" />
        <path
          className={styles.rays}
          d="M12 1.5v2M12 20.5v2M1.5 12h2M20.5 12h2M4.6 4.6 6 6M18 18l1.4 1.4M4.6 19.4 6 18M18 6l1.4-1.4"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </button>
  );
}
