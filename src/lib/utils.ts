/**
 * Class names, joined. It doesn't settle clashes between two Tailwind classes:
 * the library that does was 7KB on every page. A default that callers change
 * goes in a lower layer instead, as `.icon` does in globals.css.
 */
export { clsx as cn } from "clsx";

/** "Mike Arthur Miñoza" as "Mike Miñoza". */
export function shortName(name: string) {
  const names = name.split(" ");
  return names.length > 2 ? `${names[0]} ${names.at(-1)}` : name;
}
