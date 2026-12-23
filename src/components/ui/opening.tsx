import { Headline } from "@/components/ui/headline";
import styles from "./opening.module.css";

/** A page's headline, with a row of details under it. */
export function Opening({
  headline,
  color,
  children,
}: {
  headline: string;
  color?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={styles.opening}>
      <Headline text={headline} color={color} />
      <div className={styles.aside}>{children}</div>
    </div>
  );
}
