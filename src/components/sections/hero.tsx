import { ResumeButton } from "@/components/resume/resume-button";
import { LocalTime } from "@/components/sections/local-time";
import { ProjectBars } from "@/components/sections/project-bars";
import { Icon } from "@/components/ui/icons";
import type { Profile, Project } from "@/lib/content";

/** The opening: who he is on top, his projects as the colour underneath. */
export function Hero({
  profile,
  headline,
  projects,
}: {
  profile: Profile;
  headline: string;
  projects: Project[];
}) {
  return (
    <section id="home" data-section>
      <ProjectBars
        headline={headline}
        projects={projects}
      >
        <p className="max-w-[34rem] text-pretty">{profile.introduction}</p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4 text-base">
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-muted">
            <span>{profile.location}</span>
            {profile.timeZone && <LocalTime timeZone={profile.timeZone} />}
            {profile.openToWork && (
              <span className="font-medium text-foreground">{profile.availability}</span>
            )}
          </p>
          {profile.resume && (
            <ResumeButton
              url={profile.resume}
              name={profile.name}
              className="inline-flex h-12 items-center gap-2.5 rounded-full border-[1.5px] border-foreground px-6 font-medium transition-[scale] hover:scale-[1.03] active:scale-[0.98]"
            >
              <Icon name="file" className="size-5" />
              View résumé
            </ResumeButton>
          )}
        </div>
      </ProjectBars>
    </section>
  );
}
