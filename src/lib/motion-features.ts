/** The half of Motion that does the animating. Loaded once the page is up. */
export { domAnimation as default } from "motion/react";

/**
 * Moving things to a new place takes as much code again, and only the tools
 * filter does it. Imported from here so that it shares what is already loaded.
 */
export const loadLayout = () => import("@/lib/motion-layout").then((module) => module.default);
