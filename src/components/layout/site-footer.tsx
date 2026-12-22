import { Monogram } from "@/components/layout/monogram";
import { ResumeButton } from "@/components/resume/resume-button";
import { EmailLink } from "@/components/ui/email-link";
import { Icon } from "@/components/ui/icons";
import { PageLink } from "@/components/ui/page-link";
import type { Profile, Project } from "@/lib/content";
import { toneStyle } from "@/lib/tones";
import styles from "./site-footer.module.css";

/** The opening's colour bars come back up as the page runs out. */
export function SiteFooter({
  profile,
  heading,
  projects,
  top,
  services,
}: {
  profile: Profile;
  heading: string;
  projects: Project[];
  /** The id of the page's opening section. */
  top: string;
  services?: { label: string; href: string };
}) {
  const socials = profile.socials.filter(({ href }) => !href.startsWith("mailto:"));

  return (
    <footer id="contact" data-section className={styles.footer}>
      <div className="wrap-page">
        <h2 className="-ml-[0.05em] text-balance text-[clamp(3.75rem,13vw,13.5rem)] leading-[0.92] font-medium tracking-[-0.06em]">
          {heading}
        </h2>
        <EmailLink
          address={profile.email}
          className="group text-link relative mt-8 max-w-full text-[clamp(1.15rem,2.7vw,2.5rem)] tracking-[-0.035em]"
        >
          <span className="min-w-0 [overflow-wrap:anywhere]">{profile.email}</span>
          <Icon name="upRight" className="size-[0.8em] group-data-copied:hidden" />
          <Icon name="check" className="hidden size-[0.8em] group-data-copied:block" />
          <span
            aria-hidden
            className="absolute top-full left-0 mt-1.5 text-base tracking-normal text-muted opacity-0 transition-opacity group-data-copied:opacity-100"
          >
            Address copied
          </span>
        </EmailLink>
        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-2 pb-12 md:mt-14 md:pb-16">
          {services && (
            <PageLink href={services.href} className="text-link py-2">
              {services.label}
            </PageLink>
          )}
          {profile.resume && (
            <ResumeButton url={profile.resume} name={profile.name} className="text-link py-2">
              Résumé
            </ResumeButton>
          )}
          {socials.map(({ label, href }) => (
            <a key={href} href={href} target="_blank" rel="noreferrer" className="text-link py-2">
              {label}
            </a>
          ))}
          <a href={`#${top}`} className="text-link py-2">
            Back to top
          </a>
          <p className="flex items-center gap-3 text-muted md:ml-auto">
            <Monogram className="h-4" />
            &copy; {new Date().getFullYear()} {profile.name}
          </p>
        </div>
      </div>

      <div aria-hidden className={styles.bars}>
        {projects.map(({ slug, color }, index) => (
          <span
            key={slug}
            className="tone"
            style={{ ...toneStyle(color), "--n": index } as React.CSSProperties}
          />
        ))}
      </div>
    </footer>
  );
}
