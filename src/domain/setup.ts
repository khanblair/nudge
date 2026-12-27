export const PLATFORMS = [
  { id: 'linkedin', name: 'LinkedIn' },
  { id: 'youtube', name: 'YouTube' },
  { id: 'x', name: 'X' },
  { id: 'instagram', name: 'Instagram' },
  { id: 'tiktok', name: 'TikTok' },
  { id: 'facebook', name: 'Facebook' },
] as const;

export type PlatformId = (typeof PLATFORMS)[number]['id'];

export type PlatformChoice = { id: PlatformId; enabled: boolean; target: number };

export type ReminderKey = 'daily' | 'followUp' | 'summary';

export type SetupDraft = {
  platforms: PlatformChoice[];
  niches: string[];
  times: Record<ReminderKey, string>;
};

export const DEFAULT_TARGET = 2;
export const MIN_TARGET = 1;
export const MAX_TARGET = 21;
export const MINUTE_STEP = 5;

export function defaultDraft(): SetupDraft {
  return {
    platforms: PLATFORMS.map(({ id }) => ({ id, enabled: true, target: DEFAULT_TARGET })),
    niches: [],
    times: { daily: '09:00', followUp: '19:00', summary: '20:00' },
  };
}

export function platformName(id: PlatformId): string {
  return PLATFORMS.find((p) => p.id === id)?.name ?? id;
}

/** Why the step cannot be left yet, or null when it can. */
export function blockedReason(step: number, draft: SetupDraft): string | null {
  if (step === 0 && !draft.platforms.some((p) => p.enabled)) {
    return 'Turn on at least one platform to continue.';
  }
  if (step === 1 && draft.niches.length === 0) return 'Add at least one niche to continue.';
  return null;
}

export function weeklyTotal(platforms: PlatformChoice[]): number {
  return platforms.reduce((sum, p) => (p.enabled ? sum + p.target : sum), 0);
}

export function clampTarget(value: number): number {
  return Math.min(MAX_TARGET, Math.max(MIN_TARGET, value));
}

export function addNiche(niches: string[], raw: string): string[] {
  const name = raw.trim().replace(/\s+/g, ' ');
  if (!name) return niches;
  const exists = niches.some((n) => n.toLowerCase() === name.toLowerCase());
  return exists ? niches : [...niches, name];
}

export function formatTime(hour: number, minute: number): string {
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

export function parseTime(value: string): { hour: number; minute: number } {
  const [hour, minute] = value.split(':').map(Number);
  return { hour, minute };
}
