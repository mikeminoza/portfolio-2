import { cache } from "react";
import type { SanityImageSource } from "@sanity/image-url";
import { getClient } from "@/sanity/client";
import { isSanityConfigured } from "@/sanity/env";
import { DEFAULTS } from "@/lib/defaults";
import { nextColor } from "@/lib/tones";
import {
  educationQuery,
  experienceQuery,
  homepageQuery,
  lastEditQuery,
  profileQuery,
  projectsQuery,
  servicesQuery,
  skillsQuery,
} from "@/sanity/queries";

export type Cover = SanityImageSource & { alt?: string; lqip?: string };

/** The sections `app/page.tsx` can draw. Mirrors the list in the homepage schema. */
export const SECTION_KEYS = ["work", "about", "tools", "experience", "ask"] as const;
export type SectionKey = (typeof SECTION_KEYS)[number];

/** A section written entirely in Studio: paragraphs, then rows. */
export type TextSection = {
  key: "text";
  /** Where links to it point. */
  id: string;
  heading: string;
  paragraphs: string[];
  rows: { title: string; aside?: string; text?: string; url?: string }[];
};
export type Section = { key: SectionKey; heading: string } | TextSection;

/** How the page is put together, and the words on it that aren’t facts. */
export type Homepage = {
  headline: string;
  /** In the menu; leads to the end of the page. */
  contactButton: string;
  /** Under the introduction: coloured pieces that turn into an app. */
  buildVisible: boolean;
  buildHeading: string;
  /** One for each drawing: a table, requests, a screen. */
  buildSteps: { title: string; text?: string }[];
  sections: Section[];
  /** Above the projects that aren’t featured. */
  moreHeading: string;
  /** Over tools a project uses that aren’t in any skill group. */
  otherToolsHeading: string;
  askHeading: string;
  askText: string;
  challengeHeading: string;
  challengeText: string;
  challengeButton: string;
  /** The assistant’s first message, and the questions offered with it. */
  greeting: string;
  questions: string[];
  contactHeading: string;
  /** What a wrong address shows. */
  notFoundHeading: string;
  notFoundText: string;
  notFoundButton: string;
};

export type Service = {
  title: string;
  text: string;
  price?: string;
  /** What it can cover, a few words each. */
  includes: string[];
  /** Slugs of projects that show he can do it. */
  projects: string[];
};

/** The page at /services. */
export type ServicesPage = {
  /** Off hides the page and every link to it. */
  visible: boolean;
  /** In the menu. */
  label: string;
  heading: string;
  intro: string;
  /** Starts an email. */
  button: string;
  items: Service[];
  stepsHeading: string;
  steps: { title: string; text?: string }[];
};

export type Profile = {
  name: string;
  title: string;
  openToWork: boolean;
  /** Shown while `openToWork` is on. */
  availability: string;
  /** Beside the headline. */
  introduction: string;
  about: string;
  /** For search results and the assistant. */
  intro: string[];
  email: string;
  location: string;
  /** IANA name; the opening shows the time there. */
  timeZone?: string;
  /** Address of the uploaded PDF. No upload, no link. */
  resume?: string;
  /** Google Search Console's proof that the site is his. */
  googleVerification?: string;
  socials: { label: string; href: string }[];
};

export type Role = {
  company: string;
  title: string;
  period: string;
  employment: string;
  /** On the page. */
  description: string;
  /** For the assistant, and for which tools were used at work. */
  highlights: string[];
  /** Slugs of the projects picked for it. Without any, its highlights decide. */
  projects?: string[];
};

/** Shipped for an employer or client, versus built on his own time. */
export type ProjectKind = "professional" | "personal";

export type Project = {
  slug: string;
  title: string;
  /** Gets a bar in the opening and a full screen. The rest are listed below. */
  featured: boolean;
  /** On the page. */
  caption: string;
  /** For search results and the assistant. */
  summary: string;
  year: string;
  role: string;
  kind: ProjectKind;
  /** Hex. Fills the project’s bar and panel, and marks it across the page. */
  color: string;
  /** What it covers, in a few words each. Shown when there is no cover. */
  features: string[];
  stack: string[];
  repo?: string;
  demo?: string;
  /** Hotspot-aware cover from the CMS. Takes precedence when set. */
  cover?: Cover | null;
  /** Checked-in screenshot, used before the CMS is connected. */
  staticCover?: { src: string; alt: string };
};

/** A project before it is known which ones are featured. */
export type ProjectContent = Omit<Project, "featured"> & { featured?: boolean };

export type SkillGroup = {
  title: string;
  items: string[];
  /** The ones used in a job, beyond what projects and highlights already say. */
  atWork?: string[];
  /** Logos uploaded in the CMS, for tools `lib/tools.ts` has none for. */
  logos?: { name: string; src: string; color?: string }[];
};

export type Education = {
  degree: string;
  school: string;
  period: string;
  honors?: string;
};

/** Revalidate published content every minute. */
const fetchOptions = { next: { revalidate: 60 } } as const;

/**
 * Shape of the raw GROQ results. Everything is optional because a Studio
 * document can be saved half-filled.
 *
 * Once a Sanity project exists, `pnpm typegen` replaces these with types
 * generated from the real schema.
 */
type HomepageResult =
  | ({
      [Key in Exclude<
        keyof Homepage,
        "sections" | "questions" | "buildVisible" | "buildSteps"
      >]?: string | null;
    } & {
      buildVisible?: boolean | null;
      buildSteps?: StepResult[] | null;
      sections?: (SectionResult | null)[] | null;
      questions?: (string | null)[] | null;
    })
  | null;

type ServicesResult =
  | ({ [Key in "label" | "heading" | "intro" | "button" | "stepsHeading"]?: string | null } & {
      visible?: boolean | null;
      items?:
        | ({
            title?: string;
            text?: string;
            price?: string | null;
            includes?: (string | null)[] | null;
            projects?: (string | null)[] | null;
          } | null)[]
        | null;
      steps?: StepResult[] | null;
    })
  | null;

type StepResult = { title?: string; text?: string | null } | null;

type SectionResult = {
  key?: string | null;
  heading?: string | null;
  text?: string | null;
  rows?: ({ title?: string; aside?: string; text?: string; url?: string } | null)[] | null;
};

type ProfileResult = {
  name?: string;
  title?: string;
  openToWork?: boolean | null;
  availability?: string | null;
  introduction?: string | null;
  about?: string | null;
  intro?: (string | null)[] | null;
  email?: string;
  location?: string;
  timeZone?: string | null;
  resume?: string | null;
  googleVerification?: string | null;
  socials?: ({ label?: string; href?: string } | null)[] | null;
} | null;

type RoleResult = {
  company?: string;
  title?: string;
  period?: string;
  employment?: string;
  highlights?: (string | null)[] | null;
  projects?: (string | null)[] | null;
  description?: string;
};

type ProjectResult = {
  slug?: string;
  title?: string;
  featured?: boolean | null;
  summary?: string;
  caption?: string;
  year?: string;
  role?: string;
  kind?: ProjectKind | null;
  color?: string | null;
  features?: (string | null)[] | null;
  stack?: (string | null)[] | null;
  repo?: string | null;
  demo?: string | null;
  cover?: Cover | null;
};

type SkillGroupResult = {
  title?: string;
  items?: (string | null)[] | null;
  atWork?: (string | null)[] | null;
  logos?: ({ name?: string; src?: string | null; color?: string | null } | null)[] | null;
};

type EducationResult = {
  degree?: string;
  school?: string;
  period?: string;
  honors?: string | null;
};

const strings = (value: (string | null)[] | null | undefined): string[] =>
  (value ?? []).filter((item): item is string => Boolean(item?.trim()));

/** What Studio says, or the built-in text while the field is blank. */
const written = (value: string | null | undefined, fallback: string): string =>
  value?.trim() || fallback;

const readSteps = (steps: StepResult[] | null | undefined) =>
  (steps ?? []).flatMap((step) =>
    step?.title ? [{ title: step.title, text: step.text?.trim() || undefined }] : [],
  );

/** A page's large opening words. The page adds the full stop, as a coloured square. */
const sentence = (value: string | null | undefined, fallback: string): string =>
  written(value?.trim().replace(/\.$/, ""), fallback);

const isSectionKey = (key: string | null | undefined): key is SectionKey =>
  SECTION_KEYS.includes(key as SectionKey);

/** Each section once, skipping any that would draw nothing. */
function readSections(sections: (SectionResult | null)[]): Section[] {
  const ids = new Set<string>();

  return sections.flatMap((section): Section[] => {
    const heading = section?.heading?.trim();
    if (!section || !heading) return [];

    if (isSectionKey(section.key)) {
      if (ids.has(section.key)) return [];
      ids.add(section.key);
      return [{ key: section.key, heading }];
    }

    const paragraphs = (section.text ?? "").split(/\n\s*\n/).filter((text) => text.trim());
    const rows = (section.rows ?? []).flatMap((row) =>
      row?.title
        ? [{ title: row.title, aside: row.aside, text: row.text, url: row.url }]
        : [],
    );
    if (!paragraphs.length && !rows.length) return [];

    // Prefixed so a heading such as "Contact" can't take an existing id.
    const name = `section-${heading.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-")}`;
    let id = name;
    for (let copy = 2; ids.has(id); copy++) id = `${name}-${copy}`;
    ids.add(id);
    return [{ key: "text", id, heading, paragraphs, rows }];
  });
}

async function fetchHomepage(): Promise<Homepage> {
  const defaults = DEFAULTS.homepage;
  if (!isSanityConfigured) return defaults;

  const homepage = await getClient().fetch<HomepageResult>(
    homepageQuery,
    {},
    fetchOptions,
  );
  if (!homepage) return defaults;

  const sections = readSections(homepage.sections ?? []);
  const questions = strings(homepage.questions);
  const buildSteps = readSteps(homepage.buildSteps);

  return {
    headline: sentence(homepage.headline, defaults.headline),
    contactButton: written(homepage.contactButton, defaults.contactButton),
    buildVisible: homepage.buildVisible ?? defaults.buildVisible,
    buildHeading: written(homepage.buildHeading, defaults.buildHeading),
    buildSteps:
      buildSteps.length === defaults.buildSteps.length ? buildSteps : defaults.buildSteps,
    sections: sections.length ? sections : defaults.sections,
    moreHeading: written(homepage.moreHeading, defaults.moreHeading),
    otherToolsHeading: written(homepage.otherToolsHeading, defaults.otherToolsHeading),
    askHeading: written(homepage.askHeading, defaults.askHeading),
    askText: written(homepage.askText, defaults.askText),
    challengeHeading: written(homepage.challengeHeading, defaults.challengeHeading),
    challengeText: written(homepage.challengeText, defaults.challengeText),
    challengeButton: written(homepage.challengeButton, defaults.challengeButton),
    greeting: written(homepage.greeting, defaults.greeting),
    questions: questions.length ? questions : defaults.questions,
    contactHeading: written(homepage.contactHeading, defaults.contactHeading),
    notFoundHeading: sentence(homepage.notFoundHeading, defaults.notFoundHeading),
    notFoundText: written(homepage.notFoundText, defaults.notFoundText),
    notFoundButton: written(homepage.notFoundButton, defaults.notFoundButton),
  };
}

async function fetchServices(): Promise<ServicesPage> {
  const defaults = DEFAULTS.services;
  if (!isSanityConfigured) return defaults;

  const page = await getClient().fetch<ServicesResult>(servicesQuery, {}, fetchOptions);
  if (!page) return defaults;

  const items = (page.items ?? []).flatMap((item): Service[] =>
    item?.title && item.text
      ? [
          {
            title: item.title,
            text: item.text,
            price: item.price?.trim() || undefined,
            includes: strings(item.includes),
            projects: strings(item.projects),
          },
        ]
      : [],
  );
  const steps = readSteps(page.steps);

  return {
    visible: page.visible ?? defaults.visible,
    label: written(page.label, defaults.label),
    heading: sentence(page.heading, defaults.heading),
    intro: written(page.intro, defaults.intro),
    button: written(page.button, defaults.button),
    items: items.length ? items : defaults.items,
    stepsHeading: written(page.stepsHeading, defaults.stepsHeading),
    steps: steps.length ? steps : defaults.steps,
  };
}

/** What Studio says in its own words, for the assistant: sections, then services. */
export function writtenSections(homepage: Homepage, services: ServicesPage): TextSection[] {
  const sections = homepage.sections.filter((section) => section.key === "text");
  if (!services.visible) return sections;

  return [
    ...sections,
    {
      key: "text",
      id: "services",
      heading: services.label,
      paragraphs: [services.intro],
      rows: services.items.map(({ title, price, text }) => ({ title, aside: price, text })),
    },
  ];
}

/** An unknown name would make the clock throw, so it hides instead. */
function readTimeZone(value: string | null | undefined, location: string) {
  const { timeZone } = DEFAULTS.profile;
  if (!value) return location.includes("Philippines") ? timeZone : undefined;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: value });
    return value;
  } catch {
    return undefined;
  }
}

async function fetchProfile(): Promise<Profile> {
  const defaults = DEFAULTS.profile;
  if (!isSanityConfigured) return defaults;

  const profile = await getClient().fetch<ProfileResult>(
    profileQuery,
    {},
    fetchOptions,
  );
  if (!profile?.name) return defaults;

  const intro = strings(profile.intro);
  const location = written(profile.location, defaults.location);

  return {
    name: profile.name,
    title: written(profile.title, defaults.title),
    openToWork: profile.openToWork ?? defaults.openToWork,
    availability: written(profile.availability, defaults.availability),
    introduction: written(profile.introduction, defaults.introduction),
    about: written(profile.about, defaults.about),
    intro: intro.length ? intro : defaults.intro,
    email: written(profile.email, defaults.email),
    location,
    timeZone: readTimeZone(profile.timeZone, location),
    resume: profile.resume ?? undefined,
    // Google offers a whole <meta> tag to copy; take the code out of it.
    googleVerification:
      profile.googleVerification?.match(/content="([^"]+)"/)?.[1] ??
      (profile.googleVerification?.trim() || undefined),
    socials: (profile.socials ?? [])
      .filter((s): s is { label: string; href: string } =>
        Boolean(s?.label && s?.href),
      )
      .map(({ label, href }) => ({ label, href })),
  };
}

async function fetchExperience(): Promise<Role[]> {
  if (!isSanityConfigured) return DEFAULTS.experience;

  const roles = await getClient().fetch<RoleResult[]>(
    experienceQuery,
    {},
    fetchOptions,
  );
  if (!roles?.length) return DEFAULTS.experience;

  return roles.map((r) => {
    const highlights = strings(r.highlights);
    const bundled = DEFAULTS.experience.find(({ company }) => company === r.company);

    return {
      company: r.company ?? "",
      title: r.title ?? "",
      period: r.period ?? "",
      employment: r.employment ?? "",
      description: written(r.description, bundled?.description ?? highlights.join(" ")),
      highlights,
      projects: strings(r.projects),
    };
  });
}

const isHex = (value: string | null | undefined): value is string =>
  /^#[0-9a-f]{6}$/i.test(value ?? "");

/** As many as the opening’s bars and the full-screen panels can carry. */
const MAX_FEATURED = 6;

/** The ones switched on in Studio, or the first few when none are. */
function feature(projects: ProjectContent[]): Project[] {
  const chosen = projects.filter(({ featured }) => featured);
  const featured = new Set((chosen.length ? chosen : projects).slice(0, MAX_FEATURED));
  return projects.map((project) => ({ ...project, featured: featured.has(project) }));
}

async function fetchProjects(): Promise<Project[]> {
  if (!isSanityConfigured) return feature(DEFAULTS.projects);

  const projects = await getClient().fetch<ProjectResult[]>(
    projectsQuery,
    {},
    fetchOptions,
  );
  if (!projects?.length) return feature(DEFAULTS.projects);

  const content = projects.map((p, index): ProjectContent => {
    const bundled = DEFAULTS.projects.find(({ slug }) => slug === p.slug);
    const features = strings(p.features);

    return {
      slug: p.slug ?? "",
      title: p.title ?? "Untitled",
      featured: p.featured ?? undefined,
      caption: written(p.caption, bundled?.caption ?? p.summary ?? ""),
      summary: p.summary ?? "",
      year: p.year ?? "",
      role: p.role ?? "",
      // Unset in the CMS means a personal project — the safer default, since
      // claiming employer work that isn't his is the worse failure.
      kind: p.kind === "professional" ? "professional" : "personal",
      color: isHex(p.color) ? p.color : (bundled?.color ?? nextColor(index)),
      features: features.length ? features : (bundled?.features ?? []),
      stack: strings(p.stack),
      repo: p.repo ?? undefined,
      demo: p.demo ?? undefined,
      cover: p.cover ?? null,
    };
  });

  return feature(content);
}

async function fetchSkills(): Promise<SkillGroup[]> {
  if (!isSanityConfigured) return DEFAULTS.skills;

  const groups = await getClient().fetch<SkillGroupResult[]>(
    skillsQuery,
    {},
    fetchOptions,
  );
  if (!groups?.length) return DEFAULTS.skills;

  return groups.map((g) => {
    const bundled = DEFAULTS.skills.find(({ title }) => title === g.title);
    const atWork = strings(g.atWork);

    return {
      title: g.title ?? "",
      items: strings(g.items),
      atWork: atWork.length ? atWork : bundled?.atWork,
      logos: (g.logos ?? []).flatMap((logo) =>
        logo?.name && logo.src
          ? [{ name: logo.name, src: logo.src, color: isHex(logo.color) ? logo.color : undefined }]
          : [],
      ),
    };
  });
}

async function fetchEducation(): Promise<Education[]> {
  if (!isSanityConfigured) return DEFAULTS.education;

  const education = await getClient().fetch<EducationResult[]>(
    educationQuery,
    {},
    fetchOptions,
  );
  if (!education?.length) return DEFAULTS.education;

  return education.map((e) => ({
    degree: e.degree ?? "",
    school: e.school ?? "",
    period: e.period ?? "",
    honors: e.honors ?? undefined,
  }));
}

/** `undefined` without a CMS: a guess would tell search engines nothing. */
export async function getLastEdit(): Promise<string | undefined> {
  if (!isSanityConfigured) return undefined;
  return (await getClient().fetch<string | null>(lastEditQuery, {}, fetchOptions)) ?? undefined;
}

/**
 * Public accessors, memoised per request.
 *
 * `generateMetadata` and the page body both need the profile, and React's
 * `cache` collapses that into one round trip instead of two — the pattern the
 * Next.js metadata docs prescribe for exactly this split.
 */
export const getHomepage = cache(fetchHomepage);
export const getServices = cache(fetchServices);
export const getProfile = cache(fetchProfile);
export const getExperience = cache(fetchExperience);
export const getProjects = cache(fetchProjects);
export const getSkills = cache(fetchSkills);
export const getEducation = cache(fetchEducation);
