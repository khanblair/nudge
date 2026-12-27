const parts = (version: string) => version.replace(/^v/i, '').split('.').map((n) => Number.parseInt(n, 10) || 0);

/** Whether `latest` is a later version than `current`; `v1.2` and `1.2.0` are the same. */
export function isNewer(latest: string, current: string): boolean {
  const [a, b] = [parts(latest), parts(current)];
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const difference = (a[i] ?? 0) - (b[i] ?? 0);
    if (difference !== 0) return difference > 0;
  }
  return false;
}
