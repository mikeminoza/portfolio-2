"use client";

import { useEffect, useState } from "react";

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
  const [module, setModule] = useState<Module | null>(null);

  useEffect(() => {
    if (!wanted || module) return;

    let current = true;
    load().then(
      (loaded) => current && setModule(loaded),
      () => current && onFail(),
    );
    return () => {
      current = false;
    };
  }, [wanted, module, load, onFail]);

  return module;
}
