import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/layout/json-ld";
import { SiteFrame } from "@/components/layout/site-frame";
import { ServiceList } from "@/components/services/service-list";
import { Steps } from "@/components/services/steps";
import { Headline } from "@/components/ui/headline";
import { Icon } from "@/components/ui/icons";
import { getProfile, getProjects, getServices } from "@/lib/content";
import { buildServicesData, clampDescription } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [services, profile] = await Promise.all([getServices(), getProfile()]);
  if (!services.visible) return {};

  const title = `${services.label} — ${profile.name}`;
  const description = clampDescription(services.intro);

  return {
    title: services.label,
    description,
    alternates: { canonical: "/services" },
    openGraph: { title, description, url: "/services", siteName: profile.name, type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function ServicesPage() {
  const [services, profile, projects] = await Promise.all([
    getServices(),
    getProfile(),
    getProjects(),
  ]);
  if (!services.visible) notFound();

  const email = `mailto:${profile.email}?subject=${encodeURIComponent("A project for you")}`;

  return (
    <>
      <JsonLd data={buildServicesData(services, profile)} />
      <SiteFrame top="services">
        <section
          id="services"
          data-section
          className="wrap-page pt-[clamp(6.5rem,17svh,10rem)] pb-[clamp(3.5rem,7vw,6rem)]"
        >
          <Headline text={services.heading} color={projects.find(({ featured }) => featured)?.color} />
          <div className="mt-[clamp(1.75rem,4svh,3rem)] flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
            <p className="max-w-[36rem] text-pretty text-[clamp(1.0625rem,1.5vw,1.5rem)] leading-[1.45] tracking-[-0.012em]">
              {services.intro}
            </p>
            <a
              href={email}
              className="inline-flex h-12 items-center gap-2.5 rounded-full bg-foreground px-6 font-medium text-background transition-[scale] hover:scale-[1.03] active:scale-[0.98]"
            >
              <Icon name="mail" className="size-5" />
              {services.button}
            </a>
          </div>
        </section>
        <ServiceList items={services.items} projects={projects} />
        <Steps heading={services.stepsHeading} steps={services.steps} />
      </SiteFrame>
    </>
  );
}
