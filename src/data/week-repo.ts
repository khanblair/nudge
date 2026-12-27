import type { Day } from 'date-fns';

import { changeWeekStart, type WeekRules } from '@/domain/week';

import { dataChanged } from './changes';
import { getSetting, setSetting } from './settings-repo';

export function getWeekRules(): WeekRules {
  const stored = getSetting('week_rules');
  return stored ? (JSON.parse(stored) as WeekRules) : [];
}

export function setWeekStart(startsOn: Day, now = new Date()) {
  setSetting('week_rules', JSON.stringify(changeWeekStart(getWeekRules(), startsOn, now)));
  dataChanged();
}
