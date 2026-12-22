import type { InitialValueResolverContext } from "sanity";
import { apiVersion } from "@/sanity/env";

/** Puts a new document last, rather than tied with the first. */
export const nextOrder =
  (type: string) =>
  async (_: unknown, { getClient }: InitialValueResolverContext): Promise<number> => {
    const last = await getClient({ apiVersion }).fetch<number | null>(
      "math::max(*[_type == $type].order)",
      { type },
    );
    return (last ?? -1) + 1;
  };
