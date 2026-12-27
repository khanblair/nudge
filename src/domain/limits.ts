import type { PlatformId } from './setup';

/**
 * The longest post each platform takes on a free account. YouTube is the video description.
 * Checked 27 December 2026; only the X figure is from the platform's own documents.
 */
export const POST_LIMITS: Record<PlatformId, number> = {
  linkedin: 3000,
  youtube: 5000,
  x: 280,
  instagram: 2200,
  tiktok: 4000,
  facebook: 63206,
};

const LINK = /https?:\/\/\S+/g;
const X_LINK_LENGTH = 23;

/** Code points X counts once; everything else, such as emoji and Chinese text, counts twice. */
const isNarrow = (code: number) =>
  code <= 4351 || (code >= 8192 && code <= 8205) || (code >= 8208 && code <= 8223) || (code >= 8242 && code <= 8247);

/** Length as the platform counts it. */
export function postLength(platform: PlatformId, text: string): number {
  if (platform !== 'x') return [...text].length;
  const links = text.match(LINK)?.length ?? 0;
  const rest = [...text.replace(LINK, '')];
  return links * X_LINK_LENGTH + rest.reduce((total, char) => total + (isNarrow(char.codePointAt(0) ?? 0) ? 1 : 2), 0);
}
