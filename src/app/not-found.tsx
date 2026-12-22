import type { Metadata } from "next";
import Link from "next/link";
import { SiteFrame } from "@/components/layout/site-frame";
import { ProjectBars } from "@/components/sections/project-bars";
import { Icon } from "@/components/ui/icons";
import { getHomepage, getProjects } from "@/lib/content";

export const metadata: Metadata = {
  title: "Page not found",
  // The layout's would call this the homepage and ask for it to be listed.
  alternates: { canonical: null },
  robots: { index: false },
};

/** A wrong address still opens on the work, so there is somewhere to go. */
export default async function NotFound() {
  const [homepage, projects] = await Promise.all([getHomepage(), getProjects()]);

  return (
    <SiteFrame top="top">
      <section id="top" data-section>
        <ProjectBars
          headline={homepage.notFoundHeading}
          projects={projects.filter(({ featured }) => featured)}
          base="/"
        >
          <p className="max-w-[34rem] text-pretty">{homepage.notFoundText}</p>
          <Link
            href="/"
            className="inline-flex h-12 items-center gap-2.5 rounded-full bg-foreground px-6 text-base font-medium text-background transition-[scale] hover:scale-[1.03] active:scale-[0.98]"
          >
            {homepage.notFoundButton}
            <Icon name="arrow" className="size-5" />
          </Link>
        </ProjectBars>
      </section>
    </SiteFrame>
  );
}
