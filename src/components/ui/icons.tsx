import { cn } from "@/lib/utils";

const paths = {
  pause: "M8 5v14m8-14v14",
  play: "M6 4v16l13-8Z",
  globe: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2C6.5 8 6.5 16 12 22 17.5 16 17.5 8 12 2Z",
  rotate: "M4 9c2-4 14-4 16 0 4 7-8 10-16 6m1-4-2 4 4 3",
  grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  list: "M3 5h18M3 12h18M3 19h18",
  arrow: "M5 12h14m-6-6 6 6-6 6",
  upRight: "M5 19 19 5M6 5h13v13",
  down: "M12 3v17m-7-7 7 7 7-7",
  up: "M12 21V4m-7 7 7-7 7 7",
  pin: "M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z",
  file: "M14 2H7Q5 2 5 4v16q0 2 2 2h10q2 0 2-2V7ZM14 2v5h5M9 13h6M9 17h4",
  mail: "M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2ZM3 7l9 6 9-6",
  menu: "M3 8h18M3 16h18",
  close: "m5 5 14 14M19 5 5 19",
  check: "m4 12.5 5.5 5.5L20 6.5",
  plus: "M4 12h16M12 4v16",
  folder: "M2 6a2 2 0 0 1 2-2h5l3 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2ZM2 11h20",
  work: "M4 7h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V9q0-2 2-2ZM8 7V5q0-2 2-2h4q2 0 2 2v2M2 12q10 4 20 0M12 13v3",
  stack: "m12 3 10 5-10 5L2 8ZM2 12l10 5 10-5M2 16l10 5 10-5",
  code: "m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16",
  chat: "M21 14a4 4 0 0 1-4 4H9l-6 4V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4ZM8 10.5h.15m3.85 0h.15m3.85 0h.15",
  person: "M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21c0-9 16-9 16 0",
  education: "M1 9 12 4l11 5-11 5ZM5 11v6q7 6 14 0v-6m4-2v7",
};

export type IconName = keyof typeof paths;

export function Icon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("size-5 shrink-0", className)}
    >
      <path d={paths[name]} />
    </svg>
  );
}

export function SocialIcon({ label }: { label: string }) {
  switch (label.toLowerCase()) {
    case "github":
      return (
        <svg aria-hidden viewBox="0 0 24 24" fill="currentColor" className="size-[22px]">
          <path d="M12 .5a11.8 11.8 0 0 0-3.73 23c.6.1.81-.26.81-.57v-2.24c-3.3.71-3.99-1.4-3.99-1.4-.54-1.37-1.32-1.73-1.32-1.73-1.08-.74.08-.72.08-.72 1.19.08 1.82 1.22 1.82 1.22 1.06 1.81 2.78 1.29 3.46.99.11-.77.41-1.29.75-1.59-2.64-.3-5.42-1.32-5.42-5.86 0-1.3.47-2.35 1.23-3.18-.12-.3-.53-1.5.12-3.13 0 0 1-.32 3.26 1.21a11.4 11.4 0 0 1 5.94 0c2.26-1.53 3.25-1.21 3.25-1.21.65 1.63.24 2.83.12 3.13a4.58 4.58 0 0 1 1.23 3.18c0 4.55-2.78 5.56-5.43 5.86.43.37.81 1.09.81 2.2v3.27c0 .31.22.68.82.56A11.8 11.8 0 0 0 12 .5Z" />
        </svg>
      );
    case "linkedin":
      return (
        <svg aria-hidden viewBox="0 0 24 24" fill="currentColor" className="size-5">
          <path fillRule="evenodd" d="M2 0h20q2 0 2 2v20q0 2-2 2H2q-2 0-2-2V2q0-2 2-2Zm1.5 9H7v11.5H3.5ZM5.25 3a2.06 2.06 0 1 0 0 4.12 2.06 2.06 0 1 0 0-4.12ZM9.3 9v11.5h3.55v-5.7c0-1.5.3-2.95 2.15-2.95s1.87 1.71 1.87 3.07v5.58h3.56v-6.3c0-3.1-.68-5.48-4.3-5.48-1.75 0-2.93.96-3.41 1.87V9Z" />
        </svg>
      );
    case "email":
      return <Icon name="mail" className="size-[23px]" />;
    default:
      return <span className="text-sm font-semibold">{label}</span>;
  }
}
