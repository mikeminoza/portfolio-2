import Link from "next/link";

/** Lenis scrolls to links on this page, so those stay plain. The rest change page. */
export function PageLink({ href, ...props }: React.ComponentProps<"a"> & { href: string }) {
  return href.startsWith("#") ? <a href={href} {...props} /> : <Link href={href} {...props} />;
}
