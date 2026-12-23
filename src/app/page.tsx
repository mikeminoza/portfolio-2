import { Fragment, type ReactNode } from "react";
import { JsonLd } from "@/components/layout/json-ld";
import { SiteFrame } from "@/components/layout/site-frame";
import { ProjectsSection } from "@/components/projects/projects-section";
import { About } from "@/components/sections/about";
import { Experience } from "@/components/sections/experience";
import { Hero } from "@/components/sections/hero";
import { TextSection } from "@/components/sections/text-section";
import { Tools } from "@/components/sections/tools";
import { TryIt } from "@/components/sections/try-it";
import {
  getEducation,
  getExperience,
  getHomepage,
  getLastEdit,
  getProfile,
  getProjects,
  getSkills,
  type SectionKey,
} from "@/lib/content";
import { buildStructuredData, metaDescription } from "@/lib/seo";
import { buildToolGroups, stackLogos } from "@/lib/tools";

export default async function Home() {
  const [homepage, profile, experience, projects, skills, education, lastEdit] = await Promise.all([
    getHomepage(),
    getProfile(),
    getExperience(),
    getProjects(),
    getSkills(),
    getEducation(),
    getLastEdit(),
  ]);

  const structuredData = buildStructuredData({
    profile,
    roles: experience,
    projects,
    skills,
    education,
    description: metaDescription(profile),
    lastEdit,
  });

  const colors = projects.filter(({ featured }) => featured).map(({ color }) => color);

  /** The sections with a design of their own. Studio decides which, and in what order. */
  const draw: Record<SectionKey, (heading: string) => ReactNode> = {
    work: (heading) => (
      <ProjectsSection
        projects={projects}
        heading={heading}
        moreHeading={homepage.moreHeading}
        logos={stackLogos(projects, skills)}
      />
    ),
    about: (heading) => <About heading={heading} about={profile.about} />,
    tools: (heading) => (
      <Tools
        heading={heading}
        groups={buildToolGroups(skills, projects, experience, homepage.otherToolsHeading)}
      />
    ),
    experience: (heading) => (
      <Experience heading={heading} roles={experience} education={education} projects={projects} />
    ),
    ask: (heading) => <TryIt heading={heading} words={homepage} />,
  };

  return (
    <>
      <JsonLd data={structuredData} />
      <SiteFrame top="home">
        <Hero profile={profile} homepage={homepage} colors={colors} />
        {homepage.sections.map((section) =>
          section.key === "text" ? (
            <TextSection key={section.id} section={section} />
          ) : (
            <Fragment key={section.key}>{draw[section.key](section.heading)}</Fragment>
          ),
        )}
      </SiteFrame>
    </>
  );
}
