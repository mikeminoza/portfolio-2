import { FloatingDock } from "@/components/dock/floating-dock";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { PanelsProvider } from "@/components/panels/panels-provider";
import { StageProvider } from "@/components/stage/stage-provider";
import {
  getEducation,
  getExperience,
  getHomepage,
  getProfile,
  getProjects,
  getServices,
  getSkills,
  writtenSections,
} from "@/lib/content";

/** The menu, the closing words and the assistant, the same around every page. */
export async function SiteFrame({
  top,
  children,
}: {
  /** The id of the page's opening section. Only the homepage's is `home`. */
  top: string;
  children: React.ReactNode;
}) {
  const [homepage, services, profile, roles, projects, skills, education] = await Promise.all([
    getHomepage(),
    getServices(),
    getProfile(),
    getExperience(),
    getProjects(),
    getSkills(),
    getEducation(),
  ]);

  const featured = projects.filter((project) => project.featured);
  const home = top === "home";

  const links = homepage.sections.map((section) => {
    const id = section.key === "text" ? section.id : section.key;
    return { id, label: section.heading, href: home ? `#${id}` : `/#${id}` };
  });
  const servicesLink = services.visible && {
    id: "services",
    label: services.label,
    href: "/services",
  };

  return (
    <PanelsProvider>
      <StageProvider projects={featured.map(({ slug, title, color }) => ({ slug, title, color }))}>
        <SiteHeader
          name={profile.name}
          homeHref={home ? "#home" : "/"}
          links={servicesLink ? [...links, servicesLink] : links}
          contactButton={homepage.contactButton}
        />
        <main>{children}</main>
        <SiteFooter
          profile={profile}
          heading={homepage.contactHeading}
          projects={featured}
          top={top}
          services={servicesLink && top !== "services" ? servicesLink : undefined}
        />
        <FloatingDock
          context={{
            profile,
            roles,
            projects,
            skills,
            education,
            sections: writtenSections(homepage, services),
            questions: homepage.questions,
          }}
          greeting={homepage.greeting}
        />
      </StageProvider>
    </PanelsProvider>
  );
}
