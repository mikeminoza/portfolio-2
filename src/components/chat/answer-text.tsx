import type { ReactNode } from "react";
import { EmailLink } from "@/components/ui/email-link";
import { BARE_URL, siteName } from "@/lib/chat/links";
import styles from "./answer-text.module.css";

type Block = { kind: "p" | "ul" | "ol"; lines: string[] };

/** Paragraphs and lists. A blank line ends a paragraph, but not a list. */
function toBlocks(text: string) {
  const blocks: Block[] = [];
  let open = false;

  for (const line of text.split("\n")) {
    if (!line.trim()) {
      open = false;
      continue;
    }

    const [, bullet, number, item] = line.match(/^\s*(?:([-*•–—])|(\d{1,2}[.)]))\s+(.+)$/) ?? [];
    const last = blocks.at(-1);
    if (bullet || number) {
      const kind = bullet ? "ul" : "ol";
      if (last?.kind === kind) last.lines.push(item);
      else blocks.push({ kind, lines: [item] });
    } else if (open && last) {
      // The rest of an item, or a new line in the same paragraph.
      if (last.kind === "p") last.lines.push(line.trim());
      else last.lines.push(`${last.lines.pop()} ${line.trim()}`);
    } else {
      blocks.push({ kind: "p", lines: [line.trim().replace(/^#+\s+(.+)$/, "**$1**")] });
    }
    open = true;
  }

  return blocks;
}

const INLINE = new RegExp(
  [
    /\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/, // [name](address)
    /\*\*(.+?)\*\*/, // **bold**
    `(${BARE_URL.source})`,
    /([\w.+-]+@[\w-]+(?:\.[\w-]+)+)/, // an email address
  ]
    .map((part) => (typeof part === "string" ? part : part.source))
    .join("|"),
  "g",
);

/** Bold, links and email addresses. No web address is ever written out. */
function inline(text: string): ReactNode[] {
  const parts: ReactNode[] = [];
  let end = 0;

  for (const match of text.matchAll(INLINE)) {
    const [whole, name, address, bold, bare, email] = match;
    parts.push(text.slice(end, match.index));
    end = match.index + whole.length;

    if (bold) {
      parts.push(<strong key={match.index}>{inline(bold)}</strong>);
    } else if (email) {
      parts.push(
        <EmailLink key={match.index} address={email}>
          {email}
        </EmailLink>,
      );
    } else {
      const url = address ?? bare;
      parts.push(
        <a key={match.index} href={url} target="_blank" rel="noreferrer">
          {name ?? siteName(url)}
        </a>,
      );
    }
  }

  parts.push(text.slice(end));
  return parts;
}

/** An answer from the assistant, laid out as paragraphs, lists and links. */
export function AnswerText({ text }: { text: string }) {
  return (
    <div className={styles.answer}>
      {toBlocks(text).map(({ kind: Kind, lines }, i) =>
        Kind === "p" ? (
          <p key={i}>{inline(lines.join("\n"))}</p>
        ) : (
          <Kind key={i}>
            {lines.map((line, item) => (
              <li key={item}>{inline(line)}</li>
            ))}
          </Kind>
        ),
      )}
    </div>
  );
}
