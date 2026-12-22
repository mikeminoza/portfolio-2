import type { StructureBuilder, StructureResolver } from "sanity/structure";

/** One document that always exists, opened straight from the menu. */
const single = (S: StructureBuilder, type: string, title: string) =>
  S.listItem()
    .title(title)
    .id(type)
    .child(S.document().schemaType(type).documentId(type).title(title));

/** Every document of a type, in the order the site shows them. */
const ordered = (S: StructureBuilder, type: string, title: string) =>
  S.listItem()
    .title(title)
    .id(type)
    .schemaType(type)
    .child(
      S.documentTypeList(type)
        .title(title)
        .defaultOrdering([{ field: "order", direction: "asc" }]),
    );

export const structure: StructureResolver = (S) =>
  S.list()
    .title("Content")
    .items([
      single(S, "homepage", "Homepage"),
      single(S, "profile", "Profile"),
      single(S, "services", "Services page"),
      S.divider(),
      ordered(S, "project", "Projects"),
      ordered(S, "role", "Experience"),
      ordered(S, "education", "Education"),
      ordered(S, "skillGroup", "Skills"),
    ]);
