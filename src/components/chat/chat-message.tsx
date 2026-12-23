import { AnswerText } from "@/components/chat/answer-text";
import { Tag } from "@/components/ui/tag";
import { cn } from "@/lib/utils";

export type ChatMessage = {
  id: number;
  from: "visitor" | "site";
  text: string;
  suggestions?: string[];
};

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
            ? "rounded-br-md bg-foreground text-background"
            : "rounded-bl-md bg-surface text-foreground",
        )}
      >
        {fromVisitor ? (
          <p className="whitespace-pre-line wrap-anywhere">{message.text}</p>
        ) : (
          <AnswerText text={message.text} />
        )}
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
