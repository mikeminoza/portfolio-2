"use client";

import { useEffect, useState } from "react";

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

  return time ? <span className="border-l pl-4 tabular-nums">{time}</span> : null;
}
