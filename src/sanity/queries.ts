import { defineQuery } from "next-sanity";

export const homepageQuery = defineQuery(`
  *[_type == "homepage"][0]{
    headline,
    contactButton,
    buildVisible,
    buildHeading,
    buildSteps[]{ title, text },
    sections[]{ key, heading, text, rows[]{ title, aside, text, url } },
    moreHeading,
    otherToolsHeading,
    askHeading,
    askText,
    challengeHeading,
    challengeText,
    challengeButton,
    greeting,
    questions,
    contactHeading,
    notFoundHeading,
    notFoundText,
    notFoundButton
  }
`);

/** When anything on the site last changed, for the sitemap. */
export const lastEditQuery = defineQuery(`
  *[_type in ["homepage", "services", "profile", "project", "role", "skillGroup", "education"]]
    | order(_updatedAt desc)[0]._updatedAt
`);

export const servicesQuery = defineQuery(`
  *[_type == "services"][0]{
    visible,
    label,
    heading,
    intro,
    button,
    items[]{ title, text, price, includes, "projects": projects[]->slug.current },
    stepsHeading,
    steps[]{ title, text }
  }
`);

export const profileQuery = defineQuery(`
  *[_type == "profile"][0]{
    name,
    title,
    openToWork,
    availability,
    introduction,
    about,
    intro,
    email,
    location,
    timeZone,
    "resume": resume.asset->url,
    googleVerification,
    socials[]{ label, href }
  }
`);

export const experienceQuery = defineQuery(`
  *[_type == "role"] | order(order asc){
    company,
    title,
    period,
    employment,
    description,
    highlights,
    "projects": projects[]->slug.current
  }
`);

export const projectsQuery = defineQuery(`
  *[_type == "project"] | order(order asc, year desc){
    "slug": slug.current,
    title,
    featured,
    summary,
    caption,
    year,
    role,
    kind,
    color,
    features,
    stack,
    repo,
    demo,
    "cover": select(defined(cover.asset._ref) => cover{
      ...,
      "lqip": asset->metadata.lqip
    })
  }
`);

export const skillsQuery = defineQuery(`
  *[_type == "skillGroup"] | order(order asc){
    title,
    items,
    atWork,
    "logos": logos[]{ name, color, "src": image.asset->url }
  }
`);

export const educationQuery = defineQuery(`
  *[_type == "education"] | order(order asc, period desc){
    degree,
    school,
    period,
    honors
  }
`);
