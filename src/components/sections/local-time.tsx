"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

/** The clock in a time zone, with its short name. */
function formatter(timeZone: string) {
  const manila = timeZone === "Asia/Manila";
  const format = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour: "numeric",
    minute: "2-digit",
    // Browsers call this one "GMT+8"; people there say PHT.
    timeZoneName: manila ? undefined : "short",
  });
  return () => format.format(new Date()) + (manila ? " PHT" : "");
}

export function LocalTime({ timeZone }: { timeZone: string }) {
  const [time, setTime] = useState("");
  useEffect(() => {
    const now = formatter(timeZone);
    const tick = () => setTime(now());
    tick();
    const timer = setInterval(tick, 10000);
    return () => clearInterval(timer);
  }, [timeZone]);

  // Until the browser knows the time, a stand-in keeps its place on the line.
  return (
    <span className={cn("border-l pl-4 tabular-nums", !time && "invisible")}>
      {time || "12:00 PM PHT"}
    </span>
  );
}
