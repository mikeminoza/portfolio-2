import { Fragment, type ReactNode } from "react";
import { FloatingDock } from "@/components/dock/floating-dock";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { PanelsProvider } from "@/components/panels/panels-provider";
import { ProjectsSection } from "@/components/projects/projects-section";
import { About } from "@/components/sections/about";
import { Experience } from "@/components/sections/experience";
import { Hero } from "@/components/sections/hero";
import { TextSection } from "@/components/sections/text-section";
import { Tools } from "@/components/sections/tools";
import { TryIt } from "@/components/sections/try-it";
import { StageProvider } from "@/components/stage/stage-provider";
import {
  getEducation,
  getExperience,
  getHomepage,
  getProfile,
  getProjects,
  getSkills,
  type SectionKey,
} from "@/lib/content";
import { buildStructuredData, metaDescription } from "@/lib/seo";
import { buildToolGroups, stackLogos } from "@/lib/tools";

export default async function Home() {
  const [homepage, profile, experience, projects, skills, education] = await Promise.all([
    getHomepage(),
    getProfile(),
    getExperience(),
    getProjects(),
    getSkills(),
    getEducation(),
  ]);

  const structuredData = buildStructuredData({
    profile,
    roles: experience,
    projects,
    skills,
    education,
    description: metaDescription(profile),
  });

  const { sections, questions } = homepage;
  const featured = projects.filter((project) => project.featured);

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
      {/*
        Rendered server-side so crawlers see it in the initial HTML. The JSON
        is machine-read only, so `dangerouslySetInnerHTML` is the documented
        way to emit it — React would otherwise escape the quotes.
      */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
      <PanelsProvider>
        <StageProvider projects={featured.map(({ slug, title, color }) => ({ slug, title, color }))}>
          <SiteHeader
            name={profile.name}
            links={sections.map((section) => ({
              id: section.key === "text" ? section.id : section.key,
              label: section.heading,
            }))}
            contactButton={homepage.contactButton}
          />
          <main>
            <Hero profile={profile} headline={homepage.headline} projects={featured} />
            {sections.map((section) =>
              section.key === "text" ? (
                <TextSection key={section.id} section={section} />
              ) : (
                <Fragment key={section.key}>{draw[section.key](section.heading)}</Fragment>
              ),
            )}
          </main>
          <SiteFooter profile={profile} heading={homepage.contactHeading} projects={featured} />
          <FloatingDock
            context={{
              profile,
              roles: experience,
              projects,
              skills,
              education,
              sections: sections.filter((section) => section.key === "text"),
              questions,
            }}
            greeting={homepage.greeting}
          />
        </StageProvider>
      </PanelsProvider>
    </>
  );
}
