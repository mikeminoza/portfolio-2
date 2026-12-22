import { defineArrayMember, defineField, defineType } from "sanity";
import { DEFAULTS } from "@/lib/defaults";
import { BlanksNotice } from "@/sanity/blanks-notice";

const text = DEFAULTS.profile;

/** Singleton — the Studio structure exposes exactly one of these. */
export const profile = defineType({
  name: "profile",
  title: "Profile",
  type: "document",
  components: { input: BlanksNotice },
  groups: [
    { name: "about", title: "About you", default: true },
    { name: "contact", title: "Contact and links" },
    { name: "search", title: "Search and assistant" },
  ],
  fields: [
    defineField({
      name: "name",
      type: "string",
      group: "about",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "title",
      title: "Role",
      type: "string",
      group: "about",
      description: 'Used in the page title, search results and shared links, e.g. "Full-Stack Developer".',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "introduction",
      title: "Homepage introduction",
      type: "text",
      rows: 2,
      group: "about",
      placeholder: text.introduction,
      description: "A sentence or two under the headline.",
    }),
    defineField({
      name: "about",
      title: "About me",
      type: "text",
      rows: 4,
      group: "about",
      placeholder: text.about,
      description: "The large paragraph in the About section.",
    }),
    defineField({
      name: "openToWork",
      title: "Available for work",
      type: "boolean",
      group: "about",
      description: "Shows the text below at the top of the page. The assistant mentions it too.",
      initialValue: true,
    }),
    defineField({
      name: "availability",
      title: "Availability text",
      type: "string",
      group: "about",
      placeholder: text.availability,
      hidden: ({ document }) => document?.openToWork === false,
      validation: (rule) => rule.max(40),
    }),
    defineField({
      name: "location",
      type: "string",
      group: "about",
      description: 'e.g. "Cebu City, Philippines".',
    }),
    defineField({
      name: "timeZone",
      title: "Time zone",
      type: "string",
      group: "about",
      description: "Shows your local time beside your location.",
      options: { list: Intl.supportedValuesOf("timeZone") },
    }),
    defineField({
      name: "email",
      type: "string",
      group: "contact",
      validation: (rule) => rule.required().email(),
    }),
    defineField({
      name: "resume",
      title: "Résumé",
      type: "file",
      group: "contact",
      description:
        "Adds a “View résumé” button at the top of the page, which opens it in a pop-up. Anyone can open the PDF and see its file name, so leave out your home address and phone number, and name it something plain like Mike-Minoza-Resume.pdf.",
      options: { accept: "application/pdf" },
    }),
    defineField({
      name: "socials",
      title: "Links",
      type: "array",
      group: "contact",
      description: "Shown at the end of the page, in this order.",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({
              name: "label",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "href",
              title: "Address",
              type: "url",
              validation: (rule) =>
                rule.required().uri({ scheme: ["http", "https", "mailto"] }),
            }),
          ],
          preview: { select: { title: "label", subtitle: "href" } },
        }),
      ],
    }),
    defineField({
      name: "intro",
      title: "Profile for search and the assistant",
      type: "array",
      group: "search",
      of: [defineArrayMember({ type: "text", rows: 3 })],
      description:
        "Not shown on the page. The first paragraph is the description in search results, which cut it at about 160 characters. The assistant can use all of them.",
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: "googleVerification",
      title: "Google Search Console code",
      type: "string",
      group: "search",
      description:
        "Proves to Google that the site is yours. In Search Console, add the site as a URL prefix, choose HTML tag, and paste what it gives you here.",
    }),
  ],
  preview: {
    select: { title: "name", subtitle: "title" },
  },
});
