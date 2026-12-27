export const GOALS = ['Grow followers', 'Build a personal brand'] as const;
export const STYLES = ['Educational', 'Funny', 'Honest', 'Casual', 'Inspirational'] as const;

export type Goal = (typeof GOALS)[number];
export type Style = (typeof STYLES)[number];

export const DEFAULT_GOALS: Goal[] = [...GOALS];
export const DEFAULT_STYLES: Style[] = ['Honest', 'Casual'];

/** A stored list, keeping only choices that still exist. */
export function parseChoices<T extends string>(stored: string | null, allowed: readonly T[], fallback: T[]): T[] {
  if (stored === null) return fallback;
  const picked = stored.split('|');
  return allowed.filter((choice) => picked.includes(choice));
}

export const toggled = <T>(list: T[], item: T): T[] =>
  list.includes(item) ? list.filter((x) => x !== item) : [...list, item];

/** `casual and honest`, `educational, funny and casual`. */
export function listed(items: string[]): string {
  const words = items.map((item) => item.toLowerCase());
  return words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`;
}

/** The list with one item moved; an index outside the list is held at its end. */
export function moved<T>(items: T[], from: number, to: number): T[] {
  const next = [...items];
  const [item] = next.splice(from, 1);
  next.splice(Math.max(0, Math.min(items.length - 1, to)), 0, item);
  return next;
}
