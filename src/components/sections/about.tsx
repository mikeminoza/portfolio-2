/** One paragraph, set large. Its words light up in order as it scrolls by. */
export function About({ heading, about }: { heading: string; about: string }) {
  const words = about.split(/\s+/);

  return (
    <section id="about" data-section aria-labelledby="about-title" className="wrap-page page-section split">
      <h2 id="about-title" className="section-heading">
        {heading}
      </h2>
      <p
        data-statement
        className="max-w-[26em] text-pretty text-[clamp(1.625rem,3.1vw,3.25rem)] leading-[1.2] font-medium tracking-[-0.038em]"
      >
        {words.map((word, index) => (
          <span
            key={index}
            data-word
            style={{ "--at": `${(12 + (index / words.length) * 34).toFixed(1)}%` } as React.CSSProperties}
          >
            {word}{" "}
          </span>
        ))}
      </p>
    </section>
  );
}
