export const searchWords = (query: string): string[] => query.toLowerCase().split(/\s+/).filter(Boolean);

/** Every word has to be found, each in any of the fields. */
export function matchesAll(words: string[], fields: (string | null)[]): boolean {
  const text = fields.filter(Boolean).join('\n').toLowerCase();
  return words.every((word) => text.includes(word));
}

export type Part = { text: string; hit: boolean };

/** Splits `text` so the found words can be marked. */
export function markWords(text: string, words: string[]): Part[] {
  const lower = text.toLowerCase();
  const hits = new Array<boolean>(text.length).fill(false);
  for (const word of words) {
    for (let at = lower.indexOf(word); word && at >= 0; at = lower.indexOf(word, at + 1)) {
      hits.fill(true, at, at + word.length);
    }
  }
  const parts: Part[] = [];
  for (let i = 0; i < text.length; i++) {
    const last = parts[parts.length - 1];
    if (last && last.hit === hits[i]) last.text += text[i];
    else parts.push({ text: text[i], hit: hits[i] });
  }
  return parts;
}

/** The site of a saved link, such as `x.com`. */
export const linkHost = (link: string): string =>
  link.replace(/^[a-z]+:\/\//i, '').replace(/^www\./i, '').split(/[/?#]/)[0] || link;
