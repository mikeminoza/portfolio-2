"use client";

import { useEffect, useState } from "react";

/**
 * Opens the visitor's mail app, and copies the address as well: on a computer
 * with no mail app set up, a `mailto:` link does nothing at all.
 *
 * `data-copied` is on the link for a moment afterwards, for its children to
 * say so.
 */
export function EmailLink({
  address,
  subject,
  className,
  children,
}: {
  address: string;
  subject?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2500);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <>
      <a
        href={`mailto:${address}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`}
        // Without clipboard access the link still does its own job.
        onClick={() => void navigator.clipboard?.writeText(address).then(() => setCopied(true), () => {})}
        data-copied={copied || undefined}
        className={className}
      >
        {children}
      </a>
      <span role="status" className="sr-only">
        {copied && "Email address copied"}
      </span>
    </>
  );
}
