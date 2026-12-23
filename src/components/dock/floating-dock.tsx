"use client";

import { loadChallenge, loadChat } from "@/components/panels/load-panels";
import { usePanels } from "@/components/panels/panels-provider";
import { useStage } from "@/components/stage/stage-provider";
import { Icon } from "@/components/ui/icons";
import { RollingLabel } from "@/components/ui/rolling-label";
import { useOnDemand } from "@/hooks/use-on-demand";
import type { ChatContext } from "@/lib/chat";
import { toneStyle } from "@/lib/tones";
import { cn } from "@/lib/utils";
import { Z } from "@/lib/z-layers";

/**
 * The assistant's launcher, on every screen, plus the two overlays it and the
 * Try it section open. The launcher wears the colour of the project on screen
 * and asks about that project; elsewhere it asks about Mike.
 */
export function FloatingDock({ context, greeting }: { context: ChatContext; greeting: string }) {
  const { openPanel, openedHere, openChat, close, registerAsk } = usePanels();
  const { project, projects, direction } = useStage();

  const open = openPanel === "chat";
  const solving = openPanel === "challenge";
  // Once loaded they stay, to keep their state and to animate out.
  const chat = useOnDemand(open, loadChat, close);
  const challenge = useOnDemand(solving, loadChallenge, close);

  const color = (project ?? projects[0])?.color;
  const subject = project?.title ?? context.profile.name.split(" ")[0];

  return (
    <>
      {chat && (
        <chat.ChatPanel
          context={context}
          greeting={greeting}
          open={open}
          openedHere={openedHere}
          onClose={close}
          registerAsk={registerAsk}
        />
      )}
      {challenge && <challenge.ChallengeModal open={solving} onClose={close} />}

      <button
        type="button"
        data-assistant
        inert={open}
        onClick={() => openChat()}
        onPointerEnter={loadChat}
        onFocus={loadChat}
        aria-haspopup="dialog"
        aria-expanded={open}
        className={cn(
          "group fixed right-3 bottom-3 flex h-13 items-center gap-2.5 rounded-full border border-foreground/12 bg-background pr-5 pl-1.5 font-medium shadow-[0_10px_34px_-12px_rgb(12_10_20/0.45)] md:right-5 md:bottom-5",
          "transition-[opacity,translate] duration-400 ease-(--glide) starting:translate-y-6 starting:opacity-0",
          open ? "translate-y-6 opacity-0" : "delay-150",
          Z.assistant,
        )}
      >
        <span
          className="tone grid size-10 place-items-center rounded-full transition-[background-color,scale] duration-500 motion-safe:group-hover:scale-108"
          style={color ? toneStyle(color) : undefined}
        >
          <Icon name="chat" className="size-[1.15rem]" />
        </span>
        <span className="sr-only">Ask about {subject}</span>
        <span aria-hidden className="flex gap-[0.25em] leading-7 whitespace-nowrap">
          Ask about
          <RollingLabel id={subject} direction={direction}>
            {subject}
          </RollingLabel>
        </span>
      </button>
    </>
  );
}
