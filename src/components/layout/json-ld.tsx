/**
 * Rendered server-side so crawlers see it in the initial HTML. The JSON is
 * machine-read only, so `dangerouslySetInnerHTML` is the documented way to
 * emit it: React would otherwise escape the quotes.
 */
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
