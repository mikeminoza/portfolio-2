import { defineArrayMember, defineField, defineType } from "sanity";
import { DEFAULTS } from "@/lib/defaults";
import { BlanksNotice } from "@/sanity/blanks-notice";

/** The sections the page draws itself. `lib/content.ts` mirrors this list. */
const SECTIONS = [
  { title: "Projects", value: "work" },
  { title: "About me", value: "about" },
  { title: "Tools", value: "tools" },
  { title: "Experience and education", value: "experience" },
  { title: "Assistant and coding challenge", value: "ask" },
];

const text = DEFAULTS.homepage;

/** Singleton. How the page is put together, and the words that aren't facts. */
export const homepage = defineType({
  name: "homepage",
  title: "Homepage",
  type: "document",
  components: { input: BlanksNotice },
  groups: [
    { name: "opening", title: "Top of page", default: true },
    { name: "build", title: "Pieces to app" },
    { name: "sections", title: "Sections" },
    { name: "ask", title: "Try it" },
    { name: "assistant", title: "Assistant" },
    { name: "contact", title: "End of page" },
    { name: "notFound", title: "Page not found" },
  ],
  fields: [
    defineField({
      name: "headline",
      type: "string",
      group: "opening",
      placeholder: text.headline,
      description:
        "The large sentence at the top. The full stop is added for you, in the colour of your first project.",
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: "contactButton",
      title: "Contact button",
      type: "string",
      group: "opening",
      placeholder: text.contactButton,
      description: "In the menu. It goes to the end of the page.",
      validation: (rule) => rule.max(20),
    }),
    defineField({
      name: "buildVisible",
      title: "Show this part",
      type: "boolean",
      group: "build",
      initialValue: text.buildVisible,
      description:
        "Coloured squares under your introduction that turn into a table, then requests, then a screen as people scroll. They use your featured projects’ colours.",
    }),
    defineField({
      name: "buildHeading",
      title: "Heading",
      type: "string",
      group: "build",
      placeholder: text.buildHeading,
      validation: (rule) => rule.max(48),
    }),
    defineField({
      name: "buildSteps",
      title: "Steps",
      type: "array",
      group: "build",
      description:
        "Three, in the order of the drawings: the table, the requests, the screen. With any other number the built-in ones show.",
      of: [
        defineArrayMember({
          name: "step",
          type: "object",
          fields: [
            defineField({
              name: "title",
              type: "string",
              validation: (rule) => rule.required().max(40),
            }),
            defineField({ name: "text", type: "text", rows: 2, validation: (rule) => rule.max(90) }),
          ],
          preview: { select: { title: "title", subtitle: "text" } },
        }),
      ],
      validation: (rule) => rule.length(text.buildSteps.length),
    }),
    defineField({
      name: "sections",
      type: "array",
      group: "sections",
      description:
        "Drag to reorder. Remove one to hide it. Add a “Section of your own” for anything else, such as certificates or testimonials. The menu follows this list.",
      of: [
        defineArrayMember({
          name: "section",
          title: "Built-in section",
          type: "object",
          fields: [
            defineField({
              name: "key",
              title: "Section",
              type: "string",
              options: { list: SECTIONS },
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "heading",
              type: "string",
              description: "Used as the heading and in the menu.",
              validation: (rule) => rule.required().max(24),
            }),
          ],
          preview: {
            select: { title: "heading", key: "key" },
            prepare: ({ title, key }) => ({
              title,
              subtitle: SECTIONS.find(({ value }) => value === key)?.title,
            }),
          },
        }),
        defineArrayMember({
          name: "textSection",
          title: "Section of your own",
          type: "object",
          fields: [
            defineField({
              name: "heading",
              type: "string",
              description: "Used as the heading and in the menu.",
              validation: (rule) => rule.required().max(24),
            }),
            defineField({
              name: "text",
              type: "text",
              rows: 4,
              description: "Leave an empty line between paragraphs. Can be blank if you add rows.",
            }),
            defineField({
              name: "rows",
              type: "array",
              description: "Listed under the text, like the jobs under Experience.",
              of: [
                defineArrayMember({
                  name: "row",
                  type: "object",
                  fields: [
                    defineField({
                      name: "title",
                      type: "string",
                      validation: (rule) => rule.required(),
                    }),
                    defineField({
                      name: "aside",
                      title: "Small text on the right",
                      type: "string",
                      description: "Such as a date or a price.",
                    }),
                    defineField({ name: "text", type: "text", rows: 3 }),
                    defineField({
                      name: "url",
                      title: "Link",
                      type: "url",
                      description: "Makes the title a link.",
                    }),
                  ],
                  preview: { select: { title: "title", subtitle: "aside" } },
                }),
              ],
            }),
          ],
          preview: {
            select: { title: "heading" },
            prepare: ({ title }) => ({ title, subtitle: "Section of your own" }),
          },
        }),
      ],
      validation: (rule) =>
        rule.max(8).custom((sections) => {
          const keys = ((sections ?? []) as { key?: string }[]).flatMap(({ key }) => key ?? []);
          return new Set(keys).size === keys.length || "Each built-in section can appear once.";
        }),
    }),
    defineField({
      name: "moreHeading",
      title: "Heading for the other projects",
      type: "string",
      group: "sections",
      placeholder: text.moreHeading,
      description: "Above the list of projects that aren’t featured.",
      validation: (rule) => rule.max(24),
    }),
    defineField({
      name: "otherToolsHeading",
      title: "Heading for tools not in Skills",
      type: "string",
      group: "sections",
      placeholder: text.otherToolsHeading,
      description: "Under Tools, over the ones your projects use that no skill group lists.",
      validation: (rule) => rule.max(32),
    }),
    defineField({
      name: "askHeading",
      title: "Assistant: heading",
      type: "string",
      group: "ask",
      placeholder: text.askHeading,
      validation: (rule) => rule.max(48),
    }),
    defineField({
      name: "askText",
      title: "Assistant: text",
      type: "text",
      rows: 2,
      group: "ask",
      placeholder: text.askText,
      validation: (rule) => rule.max(160),
    }),
    defineField({
      name: "challengeHeading",
      title: "Coding challenge: heading",
      type: "string",
      group: "ask",
      placeholder: text.challengeHeading,
      validation: (rule) => rule.max(48),
    }),
    defineField({
      name: "challengeText",
      title: "Coding challenge: text",
      type: "text",
      rows: 2,
      group: "ask",
      placeholder: text.challengeText,
      validation: (rule) => rule.max(160),
    }),
    defineField({
      name: "challengeButton",
      title: "Coding challenge: button",
      type: "string",
      group: "ask",
      placeholder: text.challengeButton,
      validation: (rule) => rule.max(28),
    }),
    defineField({
      name: "greeting",
      title: "First message",
      type: "string",
      group: "assistant",
      placeholder: text.greeting,
      description: "What the assistant says when a visitor opens it.",
      validation: (rule) => rule.max(120),
    }),
    defineField({
      name: "questions",
      title: "Starter questions",
      type: "array",
      group: "assistant",
      of: [defineArrayMember({ type: "string" })],
      description: "Offered with the first message, and in the Try it section.",
      validation: (rule) => rule.max(5).unique(),
    }),
    defineField({
      name: "contactHeading",
      title: "Closing words",
      type: "string",
      group: "contact",
      placeholder: text.contactHeading,
      description: "The large words above your email.",
      validation: (rule) => rule.max(24),
    }),
    defineField({
      name: "notFoundHeading",
      title: "Page not found: heading",
      type: "string",
      group: "notFound",
      placeholder: text.notFoundHeading,
      description: "Shown at an address that doesn’t exist, above your featured projects.",
      validation: (rule) => rule.max(48),
    }),
    defineField({
      name: "notFoundText",
      title: "Page not found: text",
      type: "text",
      rows: 2,
      group: "notFound",
      placeholder: text.notFoundText,
      validation: (rule) => rule.max(200),
    }),
    defineField({
      name: "notFoundButton",
      title: "Page not found: button",
      type: "string",
      group: "notFound",
      placeholder: text.notFoundButton,
      description: "Goes to the homepage.",
      validation: (rule) => rule.max(28),
    }),
  ],
  preview: { prepare: () => ({ title: "Homepage" }) },
});
