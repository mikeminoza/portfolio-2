/** An address on its own in a sentence, without the sentence's punctuation. */
export const BARE_URL = /https?:\/\/[^\s<>]*[^\s<>.,;:!?)"”’*]/;

/** "https://www.example.com/page" as "example.com". */
export function siteName(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

const plain = (url: string) => url.replace(/^https?:\/\//, "").replace(/\/$/, "");

/**
 * Turns every address in a model's answer into a named link, "[name](url)".
 *
 * Only addresses it was given may be links: one it made up keeps its name and
 * loses the link, so a visitor is never sent somewhere that doesn't exist.
 */
export function nameLinks(text: string, names: Map<string, string>) {
  const known = new Map([...names].map(([url, name]) => [plain(url), { url, name }]));

  const pattern = new RegExp(`\\[([^\\]\\n]+)\\]\\(([^\\s)]+)\\)|${BARE_URL.source}`, "g");
  return text.replace(pattern, (match, label?: string, target?: string) => {
    const link = known.get(plain(target ?? match));
    if (!link) return label ?? siteName(match);
    // A label that is itself an address is no better than the address.
    const named = label && !/^(https?:|www\.)|\.\w+\//.test(label);
    return `[${named ? label : link.name}](${link.url})`;
  });
}
