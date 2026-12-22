"use client";

import { motion } from "motion/react";
import { ChallengeModal } from "@/components/challenge/challenge-modal";
import { ChatPanel } from "@/components/chat/chat-panel";
import { usePanels } from "@/components/panels/panels-provider";
import { useStage } from "@/components/stage/stage-provider";
import { Icon } from "@/components/ui/icons";
import { RollingLabel } from "@/components/ui/rolling-label";
import type { ChatContext } from "@/lib/chat";
import { ease } from "@/lib/motion";
import { toneStyle } from "@/lib/tones";
import { cn } from "@/lib/utils";
import { Z } from "@/lib/z-layers";

/**
 * The assistant's launcher, on every screen, plus the two overlays it and the
 * Try it section open. The launcher wears the colour of the project on screen
 * and asks about that project; elsewhere it asks about Mike.
 */
export function FloatingDock({ context, greeting }: { context: ChatContext; greeting: string }) {
  const { openPanel, openChat, close, registerAsk } = usePanels();
  const { project, projects, direction } = useStage();

  const open = openPanel === "chat";
  const color = (project ?? projects[0])?.color;
  const subject = project?.title ?? context.profile.name.split(" ")[0];

  return (
    <>
      <ChatPanel
        context={context}
        greeting={greeting}
        open={open}
        onClose={close}
        registerAsk={registerAsk}
      />
      <ChallengeModal open={openPanel === "challenge"} onClose={close} />

      <motion.button
        type="button"
        data-assistant
        inert={open}
        onClick={() => openChat()}
        aria-haspopup="dialog"
        aria-expanded={open}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: open ? 0 : 1, y: open ? 24 : 0 }}
        transition={{ duration: 0.4, ease, delay: open ? 0 : 0.15 }}
        className={cn(
          "group fixed right-3 bottom-3 flex h-13 items-center gap-2.5 rounded-full border border-foreground/12 bg-background pr-5 pl-1.5 font-medium shadow-[0_10px_34px_-12px_rgb(12_10_20/0.45)] md:right-5 md:bottom-5",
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
      </motion.button>
    </>
  );
}
