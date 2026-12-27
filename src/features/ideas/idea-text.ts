/** An idea is edited as one text: the first line is its headline. */
export function splitText(text: string): { hook: string; caption: string; hashtags: string } {
  const [first = '', ...rest] = text.trim().split('\n');
  // A last line made only of #tags stays the hashtags, so editing does not move them.
  const tagged = rest.length > 0 && /^\s*(#[^\s#]+\s*)+$/.test(rest[rest.length - 1]);
  const hashtags = tagged ? rest.pop()!.trim() : '';
  return { hook: first.trim(), caption: rest.join('\n').trim(), hashtags };
}

export const joinText = (idea: { hook: string; caption: string; hashtags: string }): string =>
  [idea.hook, idea.caption, idea.hashtags].filter(Boolean).join('\n');
