import { platformName } from '@/domain/setup';
import { weekPlatforms } from '@/features/progress/week-data';

import type { ChooserPlatform } from './platform-chooser';

/** The chooser lists platforms in the order set up, with this week's counts. */
export function chooserPlatforms(now = new Date()): ChooserPlatform[] {
  return weekPlatforms(now).map((p) => ({ id: p.id, name: platformName(p.id), logged: p.logged, target: p.target }));
}
