import { Icon } from "@/components/ui/icons";
import { RowHeading } from "@/components/ui/row-heading";
import type { TextSection as Content } from "@/lib/content";

/** A section written in Studio: paragraphs, then rows set like Experience. */
export function TextSection({ section }: { section: Content }) {
  const { id, heading, paragraphs, rows } = section;

  return (
    <section
      id={id}
      data-section
      aria-labelledby={`${id}-title`}
      className="wrap-page page-section split"
    >
      <h2 id={`${id}-title`} className="section-heading text-balance lg:sticky lg:top-28">
        {heading}
      </h2>
      <div className="min-w-0 [overflow-wrap:anywhere]">
        {paragraphs.map((paragraph, index) => (
          <p
            key={index}
            data-reveal
            className="max-w-[56ch] text-pretty text-xl leading-relaxed not-first:mt-5"
          >
            {paragraph}
          </p>
        ))}
        {rows.map(({ title, aside, text, url }, index) => (
          <article
            data-reveal
            key={index}
            className="border-b py-10 first:pt-0 last:border-b-0 last:pb-0"
          >
            <RowHeading
              aside={aside}
              title={
                url ? (
                  <a href={url} target="_blank" rel="noreferrer" className="text-link">
                    {title}
                    <Icon name="upRight" className="size-[0.7em]" />
                  </a>
                ) : (
                  title
                )
              }
            />
            {text && (
              <p className="mt-4 max-w-[62ch] text-pretty text-lg leading-relaxed">{text}</p>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
