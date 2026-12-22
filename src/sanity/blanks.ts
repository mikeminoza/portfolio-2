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
        sections: DEFAULTS.homepage.sections.map((section) => ({
          _key: section.key,
          _type: "section",
          ...section,
        })),
      };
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
