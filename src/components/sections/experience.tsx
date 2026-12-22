import { RowHeading } from "@/components/ui/row-heading";
import type { Education, Project, Role } from "@/lib/content";
import { toneStyle } from "@/lib/tones";

/** The projects picked for a role, or the professional ones its highlights name. */
function projectsFrom({ projects: picked = [], highlights }: Role, projects: Project[]) {
  if (picked.length) {
    return picked.flatMap((slug) => projects.find((project) => project.slug === slug) ?? []);
  }
  return projects.filter(
    ({ kind, title }) => kind === "professional" && highlights.some((line) => line.includes(title)),
  );
}

/** Roles, newest first, then degrees. A role links to the work it led to. */
export function Experience({
  heading,
  roles,
  education,
  projects,
}: {
  heading: string;
  roles: Role[];
  education: Education[];
  projects: Project[];
}) {
  return (
    <section
      id="experience"
      data-section
      aria-labelledby="experience-title"
      className="wrap-page page-section split"
    >
      <h2 id="experience-title" className="section-heading lg:sticky lg:top-28">
        {heading}
      </h2>
      <div>
        {roles.map((role) => {
          const { company, title, period, employment, description } = role;
          const shipped = projectsFrom(role, projects);

          return (
            <article data-reveal key={company + period} className="border-b pb-10 not-first:pt-10">
              <RowHeading title={title} aside={period} />
              <p className="mt-2 text-lg text-muted">{[company, employment].filter(Boolean).join(", ")}</p>
              <p className="mt-5 max-w-[62ch] text-pretty text-lg leading-relaxed">
                {description}
              </p>
              {shipped.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1">
                  {shipped.map(({ slug, title: project, color }) => (
                    <a key={slug} href={`#${slug}`} className="text-link py-1">
                      <span className="swatch" style={toneStyle(color)} />
                      See {project}
                    </a>
                  ))}
                </div>
              )}
            </article>
          );
        })}
        {education.map(({ degree, school, period, honors }) => (
          <article
            data-reveal
            key={degree + period}
            className="border-b pb-10 not-first:pt-10 last:border-b-0 last:pb-0"
          >
            <RowHeading title={degree} aside={period} />
            <p className="mt-2 text-lg text-muted">{[school, honors].filter(Boolean).join(", ")}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
