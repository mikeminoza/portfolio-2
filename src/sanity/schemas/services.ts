import { defineArrayMember, defineField, defineType } from "sanity";
import { DEFAULTS } from "@/lib/defaults";
import { BlanksNotice } from "@/sanity/blanks-notice";

const text = DEFAULTS.services;

/** Singleton. The page at /services. */
export const services = defineType({
  name: "services",
  title: "Services page",
  type: "document",
  components: { input: BlanksNotice },
  groups: [
    { name: "top", title: "Top of page", default: true },
    { name: "list", title: "Services" },
    { name: "steps", title: "How it works" },
  ],
  fields: [
    defineField({
      name: "visible",
      title: "Show this page",
      type: "boolean",
      group: "top",
      initialValue: true,
      description: "Turn off to hide the page and every link to it.",
    }),
    defineField({
      name: "label",
      title: "Name in the menu",
      type: "string",
      group: "top",
      placeholder: text.label,
      validation: (rule) => rule.max(14),
    }),
    defineField({
      name: "heading",
      type: "string",
      group: "top",
      placeholder: text.heading,
      description: "The large sentence at the top. The full stop is added for you.",
      validation: (rule) => rule.max(60),
    }),
    defineField({
      name: "intro",
      title: "Introduction",
      type: "text",
      rows: 3,
      group: "top",
      placeholder: text.intro,
      description: "Also the description in search results.",
      validation: (rule) => rule.max(240),
    }),
    defineField({
      name: "button",
      title: "Button",
      type: "string",
      group: "top",
      placeholder: text.button,
      description: "Starts an email to the address in Profile.",
      validation: (rule) => rule.max(32),
    }),
    defineField({
      name: "items",
      title: "Services",
      type: "array",
      group: "list",
      description: "Drag to reorder.",
      of: [
        defineArrayMember({
          name: "service",
          type: "object",
          fields: [
            defineField({
              name: "title",
              type: "string",
              validation: (rule) => rule.required().max(40),
            }),
            defineField({
              name: "text",
              title: "Description",
              type: "text",
              rows: 3,
              validation: (rule) => rule.required().max(280),
            }),
            defineField({
              name: "price",
              type: "string",
              description: "Such as “From ₱20,000”. Leave blank to show none.",
              validation: (rule) => rule.max(40),
            }),
            defineField({
              name: "includes",
              title: "What it can include",
              type: "array",
              of: [defineArrayMember({ type: "string" })],
              description: "A few words each.",
              validation: (rule) => rule.max(6).unique(),
            }),
            defineField({
              name: "projects",
              title: "Related work",
              type: "array",
              of: [
                defineArrayMember({
                  type: "reference",
                  to: [{ type: "project" }],
                  options: { disableNew: true },
                }),
              ],
              description: "Projects that show you can do this. Their colours mark the service.",
              validation: (rule) => rule.max(4).unique(),
            }),
          ],
          preview: { select: { title: "title", subtitle: "price" } },
        }),
      ],
      validation: (rule) => rule.max(8),
    }),
    defineField({
      name: "stepsHeading",
      title: "Heading above the steps",
      type: "string",
      group: "steps",
      placeholder: text.stepsHeading,
      validation: (rule) => rule.max(24),
    }),
    defineField({
      name: "steps",
      type: "array",
      group: "steps",
      description: "What happens after someone emails you, in order. The numbers are added for you.",
      of: [
        defineArrayMember({
          name: "step",
          type: "object",
          fields: [
            defineField({
              name: "title",
              type: "string",
              validation: (rule) => rule.required().max(48),
            }),
            defineField({ name: "text", type: "text", rows: 2, validation: (rule) => rule.max(200) }),
          ],
          preview: { select: { title: "title", subtitle: "text" } },
        }),
      ],
      validation: (rule) => rule.max(6),
    }),
  ],
  preview: { prepare: () => ({ title: "Services page" }) },
});
