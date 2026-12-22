import { toneStyle } from "@/lib/tones";
import styles from "./headline.module.css";

/** A page's opening sentence. Its full stop is a square of colour. */
export function Headline({ text, color }: { text: string; color?: string }) {
  const words = text.split(" ");
  const last = words.pop();

  return (
    <h1 className={styles.headline}>
      {words.map((word, index) => (
        <span key={index} className={styles.word} style={{ "--n": index } as React.CSSProperties}>
          <span>{word}</span>{" "}
        </span>
      ))}
      <span className={styles.word} style={{ "--n": words.length } as React.CSSProperties}>
        <span>
          {last}
          <span className="sr-only">.</span>
          {color && (
            <span aria-hidden className={`swatch ${styles.stop}`} style={toneStyle(color)} />
          )}
        </span>
      </span>
    </h1>
  );
}
