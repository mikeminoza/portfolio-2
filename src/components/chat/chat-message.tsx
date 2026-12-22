import { Tag } from "@/components/ui/tag";
import { cn } from "@/lib/utils";

export type ChatMessage = {
  id: number;
  from: "visitor" | "site";
  text: string;
  suggestions?: string[];
};

/** Display form of a URL: scheme dropped, percent-escapes decoded. */
function prettyUrl(url: string) {
  const bare = url.replace(/^https?:\/\//, "");
  try {
    return decodeURI(bare);
  } catch {
    // Malformed escapes make decodeURI throw; the raw form still reads fine.
    return bare;
  }
}

/** Turn bare URLs in an answer into real links, without the sentence's punctuation. */
function linkify(text: string) {
  return text.split(/(https?:\/\/\S*[^\s.,;:!?)"”’])/g).map((part, i) =>
    /^https?:\/\//.test(part) ? (
      <a
        key={i}
        href={part}
        target="_blank"
        rel="noreferrer"
        className="break-all text-accent underline underline-offset-2"
      >
        {prettyUrl(part)}
      </a>
    ) : (
      part
    ),
  );
}

export function ChatBubble({
  message,
  disabled,
  onAsk,
}: {
  message: ChatMessage;
  /** No new question can be sent right now. */
  disabled: boolean;
  onAsk: (question: string) => void;
}) {
  const fromVisitor = message.from === "visitor";

  return (
    <div className={cn("flex flex-col gap-2", fromVisitor && "items-end")}>
      <div
        className={cn(
          "max-w-[88%] rounded-2xl px-4 py-2.5 text-[0.9375rem] leading-relaxed",
          fromVisitor
            ? "rounded-br-md bg-foreground text-background [&_a]:text-background"
            : "rounded-bl-md bg-surface text-foreground",
        )}
      >
        {message.text.split("\n\n").map((paragraph, i) => (
          // Single newlines are meaningful here (one social link per line),
          // so they render as breaks rather than collapsing to spaces.
          <p key={i} className={cn("whitespace-pre-line", i > 0 && "mt-2")}>
            {linkify(paragraph)}
          </p>
        ))}
      </div>

      {message.suggestions && message.suggestions.length > 0 && (
        <ul className="flex flex-wrap gap-1.5">
          {message.suggestions.map((suggestion) => (
            <li key={suggestion}>
              <button
                type="button"
                disabled={disabled}
                onClick={() => onAsk(suggestion)}
                className="transition-opacity disabled:opacity-50"
              >
                <Tag size="sm" interactive>
                  {suggestion}
                </Tag>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
