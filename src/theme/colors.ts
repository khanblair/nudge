import type { PALETTES } from './palettes';
import type { Colors } from './tokens';

type Palette = (typeof PALETTES)[number];

const rgba = (hex: string, alpha: number) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return `rgba(${r},${g},${b},${alpha})`;
};

/** A palette's colours plus the ones derived from them. */
export function colorsOf(palette: Palette, isDark: boolean, highContrast: boolean): Colors {
  const base = isDark ? palette.dark : palette.light;
  const shadow = isDark ? '0,0,0' : '70,38,14';
  const strength = isDark ? 0.6 : 0.28;
  return {
    ...base,
    textMuted: highContrast ? base.text : base.textMuted,
    line: highContrast ? base.control : base.line,
    bar: base.surface,
    introTint: base.accentSoft,
    glass: rgba(base.surface, 0.86),
    glassLine: rgba('#FFFFFF', isDark ? 0.09 : 0.9),
    lift: `0px 18px 34px -16px rgba(${shadow},${strength}), 0px 3px 8px -3px rgba(${shadow},${strength})`,
    shade: isDark ? 0.45 : 0.2,
  };
}
