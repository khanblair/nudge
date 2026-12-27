import { z } from 'zod';

import { isNewer } from '@/domain/version';

const LATEST = 'https://api.github.com/repos/khanblair/nudge/releases/latest';
/** Only this repository's release pages are ever opened. */
const PAGE = 'https://github.com/khanblair/nudge/releases/';

const release = z.object({
  tag_name: z.string().regex(/^v?\d+(\.\d+){0,3}$/),
  html_url: z.string().startsWith(PAGE),
});

export type Update = { status: 'current' } | { status: 'newer'; version: string; url: string } | { status: 'failed' };

export async function checkForUpdate(current: string, fetchFn: typeof fetch = fetch): Promise<Update> {
  try {
    const answer = await fetchFn(LATEST, { headers: { Accept: 'application/vnd.github+json' } });
    // No release has been published yet.
    if (answer.status === 404) return { status: 'current' };
    if (!answer.ok) return { status: 'failed' };
    const parsed = release.safeParse(await answer.json());
    if (!parsed.success) return { status: 'failed' };
    const version = parsed.data.tag_name.replace(/^v/, '');
    return isNewer(version, current) ? { status: 'newer', version, url: parsed.data.html_url } : { status: 'current' };
  } catch {
    return { status: 'failed' };
  }
}
