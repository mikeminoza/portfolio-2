/** A row's title with its date or detail on the right. */
export function RowHeading({ title, aside }: { title: React.ReactNode; aside?: string }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1">
      <h3 className="text-[clamp(1.5rem,2.2vw,2.25rem)] leading-tight font-medium tracking-[-0.04em]">
        {title}
      </h3>
      {aside && <p className="text-muted">{aside}</p>}
    </div>
  );
}
