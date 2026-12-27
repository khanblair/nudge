import {
  DEFAULT_GOALS,
  DEFAULT_STYLES,
  GOALS,
  parseChoices,
  STYLES,
  type Goal,
  type Style,
} from '@/domain/preferences';
import type { StreakRule } from '@/domain/streak';

import { dataChanged } from './changes';
import { getSetting, setSetting } from './settings-repo';

const save = (key: string, value: string) => {
  setSetting(key, value);
  dataChanged();
};

export function getStreakRule(): StreakRule {
  const stored = getSetting('streak_rule');
  return stored === 'all' || stored === 'platform' ? stored : 'share';
}
export const setStreakRule = (rule: StreakRule) => save('streak_rule', rule);

export const getHaptics = (): boolean => getSetting('haptics') !== '0';
export const setHaptics = (on: boolean) => save('haptics', on ? '1' : '0');

export const getGoals = (): Goal[] => parseChoices(getSetting('goals'), GOALS, DEFAULT_GOALS);
export const setGoals = (goals: Goal[]) => save('goals', goals.join('|'));

export const getStyles = (): Style[] => parseChoices(getSetting('styles'), STYLES, DEFAULT_STYLES);
export const setStyles = (styles: Style[]) => save('styles', styles.join('|'));
