import { defineArrayMember, defineField, defineType } from "sanity";
import { BlanksNotice } from "@/sanity/blanks-notice";
import { nextOrder } from "@/sanity/next-order";

export const skillGroup = defineType({
  name: "skillGroup",
  title: "Skill group",
  type: "document",
  components: { input: BlanksNotice },
  fields: [
    defineField({
      name: "title",
      type: "string",
      description: 'e.g. "Languages", "Frameworks & libraries".',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "items",
      title: "Skills",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      options: { layout: "tags" },
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: "atWork",
      title: "Used at work",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      description:
        "The skills above that you’ve used in a job, so they appear under Professional in Tools as well. A tool in a professional project or a job’s highlights counts already.",
      options: { layout: "tags" },
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: "logos",
      title: "Extra logos",
      type: "array",
      description:
        "Common tools already have a logo. Add one here for a tool that doesn’t. Use a single-colour SVG or PNG with a transparent background; the site recolours it.",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({
              name: "name",
              type: "string",
              description: "Exactly as written in the list above.",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "image",
              type: "image",
              options: { accept: "image/svg+xml,image/png" },
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "color",
              title: "Brand colour",
              type: "string",
              description: "A hex colour such as #f6df4b, shown behind the logo.",
              validation: (rule) =>
                rule.regex(/^#[0-9a-f]{6}$/i, { name: "hex colour", invert: false }),
            }),
          ],
          preview: { select: { title: "name", media: "image" } },
        }),
      ],
    }),
    defineField({
      name: "order",
      title: "Sort order",
      type: "number",
      description: "Lower numbers appear first.",
      initialValue: nextOrder("skillGroup"),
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
    select: { title: "title", items: "items" },
    prepare: ({ title, items }) => ({
      title,
      subtitle: (items as string[] | undefined)?.join(", "),
    }),
  },
});
