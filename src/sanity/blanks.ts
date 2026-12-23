import type { SanityClient } from "sanity";
import { DEFAULTS } from "@/lib/defaults";

type Fields = Record<string, unknown>;

const isBlank = (value: unknown) =>
  value == null ||
  (typeof value === "string" && !value.trim()) ||
  (Array.isArray(value) && !value.length);

/** What the site shows for a document's fields while they are blank. */
function builtInText(type: string, doc: Fields): Fields {
  switch (type) {
    case "homepage":
      return {
        ...DEFAULTS.homepage,
        buildSteps: DEFAULTS.homepage.buildSteps.map((step, index) => ({
          _key: `step-${index}`,
          _type: "step",
          ...step,
        })),
        sections: DEFAULTS.homepage.sections.map((section) => ({
          _key: section.key,
          _type: "section",
          ...section,
        })),
      };
    case "services": {
      const { items, steps, ...words } = DEFAULTS.services;
      const keyed = <T extends object>(list: T[], type: string) =>
        list.map((item, index) => ({ _key: `${type}-${index}`, _type: type, ...item }));
      return { ...words, items: keyed(items, "service"), steps: keyed(steps, "step") };
    }
    case "profile": {
      const { introduction, about, openToWork, availability, timeZone } = DEFAULTS.profile;
      return { introduction, about, openToWork, availability, timeZone };
    }
    case "project": {
      const slug = (doc.slug as { current?: string } | undefined)?.current;
      const project = DEFAULTS.projects.find((item) => item.slug === slug);
      return project
        ? { caption: project.caption, color: project.color, features: project.features }
        : {};
    }
    case "role": {
      const role = DEFAULTS.experience.find(({ company }) => company === doc.company);
      return role ? { description: role.description } : {};
    }
    case "skillGroup": {
      const group = DEFAULTS.skills.find(({ title }) => title === doc.title);
      return group ? { atWork: group.atWork } : {};
    }
    default:
      return {};
  }
}

/** Blank fields the site fills from its code, each with the text it uses. */
export const findBlanks = (type: string, doc: Fields = {}): [field: string, value: unknown][] =>
  Object.entries(builtInText(type, doc)).filter(
    ([field, value]) => isBlank(doc[field]) && !isBlank(value),
  );

/** Those fields, ready to save. Built-in text names projects by slug; Studio links to them. */
export async function loadBlanks(
  type: string,
  doc: Fields | undefined,
  client: SanityClient,
): Promise<[field: string, value: unknown][]> {
  const blanks = findBlanks(type, doc);
  if (type !== "services") return blanks;

  const projects = await client
    .fetch<{ _id: string; slug?: string }[]>(
      `*[_type == "project" && !(_id in path("drafts.**"))]{ _id, "slug": slug.current }`,
    )
    .catch(() => []);

  return blanks.map(([field, value]) => {
    if (field !== "items") return [field, value];
    const items = value as typeof DEFAULTS.services.items;
    return [
      field,
      items.map((item) => ({
        ...item,
        projects: item.projects.flatMap((slug) => {
          const project = projects.find((candidate) => candidate.slug === slug);
          return project ? [{ _key: slug, _type: "reference", _ref: project._id }] : [];
        }),
      })),
    ];
  });
}
