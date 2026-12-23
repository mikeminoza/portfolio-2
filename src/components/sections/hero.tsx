import { ResumeButton } from "@/components/resume/resume-button";
import { LocalTime } from "@/components/sections/local-time";
import { BuildStory } from "@/components/sections/build-story";
import { Icon } from "@/components/ui/icons";
import { Opening } from "@/components/ui/opening";
import type { Homepage, Profile } from "@/lib/content";

/** The opening: who he is on top, then how the pieces of an app come together. */
export function Hero({
  profile,
  homepage,
  colors,
}: {
  profile: Profile;
  homepage: Homepage;
  /** Of the featured projects, in order. */
  colors: string[];
}) {
  return (
    <section id="home" data-section>
      <Opening headline={homepage.headline} color={colors[0]}>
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
      </Opening>
      {homepage.buildVisible && colors.length > 0 && (
        <BuildStory heading={homepage.buildHeading} steps={homepage.buildSteps} colors={colors} />
      )}
    </section>
  );
}
