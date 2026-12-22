import type { ServicesPage } from "@/lib/content";

/** What happens after someone writes, in order. */
export function Steps({ heading, steps }: { heading: string; steps: ServicesPage["steps"] }) {
  return (
    <section aria-labelledby="steps-title" className="wrap-page page-section split">
      <h2 id="steps-title" className="section-heading text-balance">
        {heading}
      </h2>
      <ol className="grid gap-x-12 gap-y-10 sm:grid-cols-2">
        {steps.map(({ title, text }, index) => (
          <li key={title} data-reveal>
            <span aria-hidden className="text-lg text-muted tabular-nums">
              {index + 1}
            </span>
            <h3 className="mt-2 text-[clamp(1.375rem,1.9vw,1.875rem)] leading-tight font-medium tracking-[-0.035em]">
              {title}
            </h3>
            {text && <p className="mt-2 max-w-[40ch] text-pretty text-lg leading-relaxed">{text}</p>}
          </li>
        ))}
      </ol>
    </section>
  );
}
