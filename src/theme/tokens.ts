import type { BaseColors } from './palettes';

export type Colors = BaseColors & {
  /** Tab bar and action sheets: nearly opaque so content scrolls under them. */
  bar: string;
  /** Intro screens only: background glow, floating cards and soft shadows. */
  introTint: string;
  glass: string;
  glassLine: string;
  lift: string;
  shade: number;
};

/** Gold used by the logo dot and sparkles in both themes. */
export const gold = '#F2B544';

type TypeToken = {
  size: number;
  line: number;
  weight: 'regular' | 'semibold' | 'bold';
  tracking: number;
  /** Titles and large numbers, which can use the title font. */
  title?: boolean;
};

const token = (size: number, line: number, weight: TypeToken['weight'], tracking = 0, title = false): TypeToken => ({
  size,
  line,
  weight,
  tracking,
  title,
});

export const TYPE_SCALE = {
  display: token(40, 48, 'bold', -1.2, true),
  largeTitle: token(34, 41, 'bold', -0.68, true),
  heading: token(28, 34, 'bold', -0.56, true),
  title: token(22, 28, 'bold', 0, true),
  headline: token(17, 22, 'semibold'),
  body: token(17, 22, 'regular'),
  subheadline: token(15, 20, 'regular'),
  button: token(15, 20, 'semibold'),
  footnote: token(13, 18, 'regular'),
  caption: token(12, 16, 'regular'),
};

export type TypeName = keyof typeof TYPE_SCALE;

export const space = { s1: 4, s2: 8, s3: 12, s4: 16, s6: 24, s8: 32 } as const;
/** The smallest touch target, whatever the settings say. */
export const touch = 48;
/** Tab bar height without the bottom inset. */
export const TAB_BAR_HEIGHT = 64;
