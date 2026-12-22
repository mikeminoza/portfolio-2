import { defineArrayMember, defineField, defineType } from "sanity";
import { BlanksNotice } from "@/sanity/blanks-notice";
import { nextOrder } from "@/sanity/next-order";

export const project = defineType({
  name: "project",
  title: "Project",
  type: "document",
  components: { input: BlanksNotice },
  groups: [
    { name: "words", title: "About it", default: true },
    { name: "look", title: "Look" },
    { name: "place", title: "Place on the page" },
  ],
  fields: [
    defineField({
      name: "title",
      type: "string",
      group: "words",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      type: "slug",
      group: "words",
      description: "Press Generate. Links to the project end in it.",
      options: { source: "title", maxLength: 96 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "featured",
      title: "Feature on homepage",
      type: "boolean",
      group: "place",
      description:
        "Featured projects get a bar at the top of the page and a full screen each. The first 6 by sort order are used, and every other project goes in the list below them. If none are switched on, the first 6 projects are featured.",
    }),
    defineField({
      name: "caption",
      title: "Description on the page",
      type: "text",
      rows: 3,
      group: "words",
      description: "Two short sentences. Leave blank to show the summary instead.",
      validation: (rule) => rule.max(220),
    }),
    defineField({
      name: "summary",
      title: "Summary for search and the assistant",
      type: "text",
      rows: 3,
      group: "words",
      description: "Two sentences. What it is and what was hard about it.",
      validation: (rule) => rule.required().max(280),
    }),
    defineField({
      name: "color",
      title: "Project colour",
      type: "string",
      group: "look",
      description:
        "A hex colour such as #f6df4b. It fills the project’s bar and panel and marks it across the page. Text switches between dark and light to stay readable. Leave blank for a default.",
      validation: (rule) =>
        rule.regex(/^#[0-9a-f]{6}$/i, { name: "hex colour", invert: false }),
    }),
    defineField({
      name: "features",
      title: "What it covers",
      type: "array",
      group: "look",
      of: [defineArrayMember({ type: "string" })],
      description: "Up to four short names. Shown large when the project has no cover image.",
      validation: (rule) => rule.max(4),
    }),
    defineField({
      name: "cover",
      title: "Cover image",
      type: "image",
      group: "look",
      options: { hotspot: true },
      fields: [
        defineField({
          name: "alt",
          type: "string",
          title: "Alt text",
          validation: (rule) => rule.required(),
        }),
      ],
    }),
    defineField({
      name: "year",
      type: "string",
      group: "words",
      description: 'e.g. "2026" or "2025 — Present".',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "role",
      title: "Your role",
      type: "string",
      group: "words",
      description: 'e.g. "Full-stack", "Frontend", "Backend" or "Design + build".',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "kind",
      title: "Project kind",
      type: "string",
      group: "words",
      description: "Shipped for an employer or client, or built on your own time. Sets the badge and the Tools filter.",
      options: {
        list: [
          { title: "Professional", value: "professional" },
          { title: "Personal", value: "personal" },
        ],
        layout: "radio",
      },
      initialValue: "personal",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "stack",
      title: "Built with",
      type: "array",
      group: "words",
      of: [defineArrayMember({ type: "string" })],
      description: "Type a tool and press Enter. It appears under Tools as well.",
      options: { layout: "tags" },
    }),
    defineField({
      name: "repo",
      title: "Link to the code",
      type: "url",
      group: "words",
    }),
    defineField({
      name: "demo",
      title: "Link to the live site",
      type: "url",
      group: "words",
      description: "Leave empty if there is nothing deployed to link to.",
    }),
    defineField({
      name: "order",
      title: "Sort order",
      type: "number",
      group: "place",
      description: "Lower numbers appear first. A new project starts last.",
      initialValue: nextOrder("project"),
    }),
  ],
  orderings: [
    {
      title: "Sort order",
      name: "orderAsc",
      by: [{ field: "order", direction: "asc" }],
    },
  ],
  preview: {
    select: { title: "title", year: "year", kind: "kind", order: "order", media: "cover" },
    prepare: ({ title, year, kind, order, media }) => ({
      title,
      subtitle: [
        order != null && `Order ${order}`,
        kind === "professional" ? "Professional" : "Personal",
        year,
      ]
        .filter(Boolean)
        .join(", "),
      media,
    }),
  },
});
