export type Colors = {
  bg: string;
  surface: string;
  text: string;
  textMuted: string;
  line: string;
  control: string;
  accent: string;
  accentSoft: string;
  onAccent: string;
  success: string;
  warning: string;
  danger: string;
  tile: string;
  /** Tab bar and action sheets: nearly opaque so content scrolls under them. */
  bar: string;
  /** Intro screens only: background glow, floating cards and soft shadows. */
  introTint: string;
  glass: string;
  glassLine: string;
  lift: string;
  shade: number;
};

// Paper orange. The other nine palettes arrive with T1.6.
export const light: Colors = {
  bg: '#F7F6F3',
  surface: '#FFFFFF',
  text: '#1C1B19',
  textMuted: '#66635C',
  line: '#E4E1DA',
  control: '#85807A',
  accent: '#A8490D',
  accentSoft: '#FBEEE4',
  onAccent: '#FFFFFF',
  success: '#2A7248',
  warning: '#7D5800',
  danger: '#B3261E',
  tile: '#F1EFEA',
  bar: '#FFFFFF',
  introTint: '#FBEEE4',
  glass: 'rgba(255,255,255,0.86)',
  glassLine: 'rgba(255,255,255,0.9)',
  lift: '0px 18px 34px -16px rgba(70,38,14,0.28), 0px 3px 8px -3px rgba(70,38,14,0.28)',
  shade: 0.2,
};

export const dark: Colors = {
  bg: '#161513',
  surface: '#1F1E1B',
  text: '#EEECE6',
  textMuted: '#A5A198',
  line: '#35332E',
  control: '#77736A',
  accent: '#F08C45',
  accentSoft: '#33251A',
  onAccent: '#1A1208',
  success: '#6CC490',
  warning: '#E0B34A',
  danger: '#F2928A',
  tile: '#2A2925',
  bar: '#1F1E1B',
  introTint: '#33251A',
  glass: 'rgba(31,30,27,0.86)',
  glassLine: 'rgba(255,255,255,0.09)',
  lift: '0px 18px 34px -16px rgba(0,0,0,0.6), 0px 3px 8px -3px rgba(0,0,0,0.6)',
  shade: 0.45,
};

/** Gold used by the logo dot and sparkles in both themes. */
export const gold = '#F2B544';

export const font = {
  regular: 'Inter_400Regular',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
} as const;

export const type = {
  display: { fontFamily: font.bold, fontSize: 40, lineHeight: 48, letterSpacing: -1.2 },
  largeTitle: { fontFamily: font.bold, fontSize: 34, lineHeight: 41, letterSpacing: -0.68 },
  heading: { fontFamily: font.bold, fontSize: 28, lineHeight: 34, letterSpacing: -0.56 },
  title: { fontFamily: font.bold, fontSize: 22, lineHeight: 28 },
  headline: { fontFamily: font.semibold, fontSize: 17, lineHeight: 22 },
  body: { fontFamily: font.regular, fontSize: 17, lineHeight: 22 },
  subheadline: { fontFamily: font.regular, fontSize: 15, lineHeight: 20 },
  button: { fontFamily: font.semibold, fontSize: 15, lineHeight: 20 },
  footnote: { fontFamily: font.regular, fontSize: 13, lineHeight: 18 },
  caption: { fontFamily: font.regular, fontSize: 12, lineHeight: 16 },
} as const;

export const radius = { card: 18, button: 14, tile: 11, full: 999 } as const;
export const space = { s1: 4, s2: 8, s3: 12, s4: 16, s6: 24, s8: 32 } as const;
export const touch = 48;
/** Tab bar height without the bottom inset. */
export const TAB_BAR_HEIGHT = 64;
