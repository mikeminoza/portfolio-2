import type { Project, ProjectKind, Role, SkillGroup } from "@/lib/content";

/** `symbol` is an id in the bundled sheet, `src` an upload from Studio. */
export type Logo = { color: string } & ({ symbol: string } | { src: string });

/**
 * Skill names → symbols in `components/ui/tool-logos.svg` (Simple Icons, CC0) and the
 * brand's own colour. A name missing here can bring its own logo from Studio;
 * with neither, the skill is listed as text.
 */
const LOGOS: Record<string, [symbol: string, color: string]> = {
  PHP: ["php", "#777bb4"],
  JavaScript: ["javascript", "#f7df1e"],
  TypeScript: ["typescript", "#3178c6"],
  Python: ["python", "#3776ab"],
  Java: ["java", "#ed8b00"],
  C: ["c", "#a8b9cc"],
  HTML: ["html", "#e34f26"],
  CSS: ["css", "#663399"],
  Laravel: ["laravel", "#ff2d20"],
  React: ["react", "#61dafb"],
  // React Native uses React's own logo.
  "React Native": ["react", "#61dafb"],
  Expo: ["expo", "#1c2024"],
  "Next.js": ["nextjs", "#000000"],
  "Vue.js": ["vue", "#4fc08d"],
  "Nuxt.js": ["nuxt", "#00dc82"],
  "Tailwind CSS": ["tailwind", "#06b6d4"],
  Bootstrap: ["bootstrap", "#7952b3"],
  "Sanity CMS": ["sanity", "#f03e2f"],
  GSAP: ["gsap", "#0ae448"],
  "Three.js": ["threejs", "#000000"],
  MySQL: ["mysql", "#4479a1"],
  PostgreSQL: ["postgresql", "#4169e1"],
  Supabase: ["supabase", "#3fcf8e"],
  Git: ["git", "#f05032"],
  GitHub: ["github", "#181717"],
  Docker: ["docker", "#2496ed"],
  Postman: ["postman", "#ff6c37"],
  Composer: ["composer", "#885630"],
  Vite: ["vite", "#9135ff"],
  AWS: ["aws", "#232f3e"],
  Vercel: ["vercel", "#000000"],
  Figma: ["figma", "#f24e1e"],
  "Claude Code": ["claude", "#d97757"],
  Jira: ["jira", "#0052cc"],
  "Gemini AI": ["gemini", "#8e75b2"],
};

/** For an uploaded logo with no colour of its own. */
const PLAIN = "#16151a";

/** "Next.js", "NextJS" and "next" are one tool, however Studio spells it. */
const toKey = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9+#]/g, "")
    .replace(/(?<=.)js$/, "");

const BUILT_IN = new Map(
  Object.entries(LOGOS).map(([name, [symbol, color]]) => [toKey(name), { symbol, color }]),
);

/** Finds a tool's logo, uploads from Studio first. */
function logoFinder(skills: SkillGroup[]) {
  const uploads = new Map(
    skills.flatMap(({ logos = [] }) =>
      logos.map(({ name, src, color = PLAIN }) => [toKey(name), { src, color }] as const),
    ),
  );
  return (name: string): Logo | undefined => uploads.get(toKey(name)) ?? BUILT_IN.get(toKey(name));
}

/** Logos for everything in the projects' stacks, by the name used there. */
export function stackLogos(projects: Project[], skills: SkillGroup[]): Record<string, Logo> {
  const find = logoFinder(skills);
  return Object.fromEntries(
    projects.flatMap(({ stack }) =>
      stack.flatMap((name) => {
        const logo = find(name);
        return logo ? [[name, logo]] : [];
      }),
    ),
  );
}

export type Tool = {
  name: string;
  logo: Logo;
  /** Where it was used, which is what the filter goes by. */
  kinds: ProjectKind[];
};

export type ToolGroup = {
  title: string;
  tools: Tool[];
  /** Skills in the group with no logo. `kinds` is empty when nothing says where. */
  others: { name: string; kinds: ProjectKind[] }[];
};

/** Whole-word match, so "C" isn't found in "CSS" nor "Git" in "GitHub". */
function mentions(text: string, name: string) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?<![\\w.])${escaped}(?![\\w+#])`).test(text);
}

/**
 * The Tools section, worked out from what is already in the CMS. A tool counts
 * as professional when a skill group says it was used at work, or when a
 * professional project's stack or a role's highlights name it.
 */
export function buildToolGroups(
  skills: SkillGroup[],
  projects: Project[],
  roles: Role[],
  /** Over tools a project uses that aren't in any skill group. */
  otherHeading: string,
): ToolGroup[] {
  const find = logoFinder(skills);
  const atWork = new Set(skills.flatMap((group) => (group.atWork ?? []).map(toKey)));
  const listed = new Set(skills.flatMap(({ items }) => items.map(toKey)));
  const unlisted = new Map(
    projects
      .flatMap(({ stack }) => stack)
      .filter((name) => !listed.has(toKey(name)))
      .map((name) => [toKey(name), name]),
  );

  const groups = skills.map(({ title, items }) => sort(title, items));
  // Used in a project but missing from Skills: still a tool he has used.
  groups.push(sort(otherHeading, [...unlisted.values()]));

  return groups.filter(({ tools, others }) => tools.length || others.length);

  function sort(title: string, names: string[]): ToolGroup {
    const tools: Tool[] = [];
    const others: ToolGroup["others"] = [];
    for (const name of names) {
      const logo = find(name);
      if (logo) tools.push({ name, logo, kinds: kindsOf(name) });
      else others.push({ name, kinds: statedKinds(name) });
    }
    return { title, tools, others };
  }

  /** Where the projects' stacks use it. */
  function inStacks(name: string) {
    return new Set(
      projects
        .filter(({ stack }) => stack.some((item) => toKey(item) === toKey(name)))
        .map(({ kind }) => kind),
    );
  }

  /** Only what a stack or "Used at work" says outright, with no guess. */
  function statedKinds(name: string): ProjectKind[] {
    const kinds = inStacks(name);
    if (atWork.has(toKey(name))) kinds.add("professional");
    return [...kinds];
  }

  function kindsOf(name: string): ProjectKind[] {
    const kinds = inStacks(name);
    if (roles.some(({ highlights }) => mentions(highlights.join(" "), name))) {
      kinds.add("professional");
    }
    // Learned somewhere, and no project or job says where.
    if (!kinds.size) kinds.add("personal");
    // Said by hand, so it adds to the rest and never takes away.
    if (atWork.has(toKey(name))) kinds.add("professional");
    return [...kinds];
  }
}
