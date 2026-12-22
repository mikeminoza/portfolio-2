import { PageLink } from "@/components/ui/page-link";
import type { Project, Service } from "@/lib/content";
import { toneStyle } from "@/lib/tones";
import styles from "./service-list.module.css";

/** Each service under the colours of the projects that show he can do it. */
export function ServiceList({ items, projects }: { items: Service[]; projects: Project[] }) {
  return (
    <ul className="wrap-page">
      {items.map(({ title, text, price, includes, projects: slugs }) => {
        const work = slugs.flatMap((slug) => projects.find((project) => project.slug === slug) ?? []);

        return (
          <li key={title} data-reveal className={styles.service}>
            <span aria-hidden className={styles.stripe}>
              {work.map(({ slug, color }) => (
                <span key={slug} className="tone" style={toneStyle(color)} />
              ))}
            </span>

            <div>
              <h2 className="text-[clamp(1.875rem,3.4vw,3.5rem)] leading-[1.05] font-medium tracking-[-0.045em] text-balance">
                {title}
              </h2>
              {price && <p className="mt-3 text-lg text-muted">{price}</p>}
            </div>

            <div className="min-w-0">
              <p className="max-w-[46ch] text-pretty text-[clamp(1.125rem,1.5vw,1.5rem)] leading-normal tracking-[-0.012em]">
                {text}
              </p>
              {includes.length > 0 && (
                <ul className="mt-6 flex flex-wrap gap-2" aria-label="Can include">
                  {includes.map((item) => (
                    <li key={item} className="rounded-full border px-4 py-2 text-[0.9375rem]">
                      {item}
                    </li>
                  ))}
                </ul>
              )}
              {work.length > 0 && (
                <p className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-1">
                  <span className="text-muted">Related work</span>
                  {work.map(({ slug, title: name, color }) => (
                    <PageLink key={slug} href={`/#${slug}`} className="text-link py-1.5">
                      <span aria-hidden className="swatch" style={toneStyle(color)} />
                      {name}
                    </PageLink>
                  ))}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
