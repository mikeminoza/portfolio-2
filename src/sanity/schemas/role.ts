import { defineArrayMember, defineField, defineType } from "sanity";
import { BlanksNotice } from "@/sanity/blanks-notice";
import { nextOrder } from "@/sanity/next-order";

export const role = defineType({
  name: "role",
  title: "Experience",
  type: "document",
  components: { input: BlanksNotice },
  fields: [
    defineField({
      name: "company",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "title",
      title: "Job title",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "period",
      type: "string",
      description: 'e.g. "Nov 2025 — Present".',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "employment",
      type: "string",
      description: 'e.g. "Full time", "Contract" or "Internship". Leave empty to hide.',
    }),
    defineField({
      name: "description",
      title: "Description on the page",
      type: "text",
      rows: 4,
      description: "What you worked on, written in the first person. Leave blank to show the highlights instead.",
    }),
    defineField({
      name: "projects",
      title: "Projects from this job",
      type: "array",
      of: [
        defineArrayMember({
          type: "reference",
          to: [{ type: "project" }],
          options: { filter: 'kind == "professional"', disableNew: true },
        }),
      ],
      description:
        "The “See…” links under this job, in this order. Pick every one you want shown. Only projects marked Professional are listed. Leave blank to link the ones named in the highlights.",
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: "highlights",
      title: "Highlights for the assistant",
      type: "array",
      of: [defineArrayMember({ type: "text", rows: 2 })],
      description:
        "One thing per entry, starting with a verb. A tool named here counts as used at work under Tools.",
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: "order",
      title: "Sort order",
      type: "number",
      description: "Lower numbers appear first. Most recent role first.",
      initialValue: nextOrder("role"),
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
    select: { title: "company", subtitle: "period" },
  },
});
