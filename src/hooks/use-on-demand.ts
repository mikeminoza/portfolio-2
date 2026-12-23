"use client";

import { useEffect, useState } from "react";

/** What is already here, so the next page has it from its first render. */
const fetched = new Map<() => Promise<object>, object>();

/**
 * Fetches a module the first time it is wanted; `null` until it is there.
 *
 * Not `next/dynamic`: a failed download there replaces the whole page with an
 * error. Here `onFail` runs, and wanting it again tries again.
 */
export function useOnDemand<Module extends object>(
  wanted: boolean,
  load: () => Promise<Module>,
  onFail: () => void,
) {
  const [module, setModule] = useState<Module | null>(
    () => (fetched.get(load) as Module | undefined) ?? null,
  );

  useEffect(() => {
    if (!wanted || module) return;

    let current = true;
    load().then(
      (loaded) => {
        fetched.set(load, loaded);
        if (current) setModule(loaded);
      },
      () => current && onFail(),
    );
    return () => {
      current = false;
    };
  }, [wanted, module, load, onFail]);

  return module;
}
