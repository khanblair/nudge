import type { TextStyle } from 'react-native';

import {
  BUTTON_HEIGHT,
  DENSITY_SCALE,
  RADIUS,
  textScale,
  type Appearance,
} from '@/domain/appearance';

import { fontSet, type FontSet } from './fonts';
import { PALETTES, type PaletteId } from './palettes';
import { colorsOf } from './colors';
import { gold, space, touch, TYPE_SCALE, type TypeName } from './tokens';

const MIN_TEXT = 11;

function typeStyles(font: FontSet, titles: FontSet, scale: number) {
  const entries = Object.entries(TYPE_SCALE).map(([name, t]) => {
    const size = Math.max(MIN_TEXT, Math.round(t.size * scale * 10) / 10);
    const style: TextStyle = {
      ...(t.title ? titles : font)[t.weight],
      fontSize: size,
      lineHeight: Math.round((t.line * size) / t.size),
      letterSpacing: t.tracking * scale,
    };
    return [name, style];
  });
  return Object.fromEntries(entries) as Record<TypeName, TextStyle>;
}

/** Everything a component needs to draw, for one set of choices. */
export function buildTheme(appearance: Appearance, isDark: boolean, phoneScale: number) {
  const scale = textScale(appearance.textSize, phoneScale);
  const density = DENSITY_SCALE[appearance.density];
  const font = fontSet(appearance.appFont);
  const titles = appearance.titleFont === 'bricolage' ? fontSet('bricolage') : font;
  const palette = PALETTES.find((p) => p.id === (appearance.palette as PaletteId)) ?? PALETTES[0];
  return {
    isDark,
    colors: colorsOf(palette, isDark, appearance.highContrast),
    font,
    type: typeStyles(font, titles, scale),
    radius: { ...RADIUS[appearance.corners], full: 999 },
    space,
    /** Vertical padding and gaps, which follow the spacing setting. */
    v: (points: number) => Math.round(points * density),
    /** Tiles, day marks and other sizes that follow the text size. */
    sz: (points: number) => Math.round(points * scale),
    touch,
    buttonHeight: BUTTON_HEIGHT[appearance.buttonSize],
    gold,
  };
}
