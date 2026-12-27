import { useMemo } from 'react';
import {
  StyleSheet,
  useColorScheme,
  useWindowDimensions,
  type ImageStyle,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import type { Appearance } from '@/domain/appearance';

import { useAppearance } from './appearance-store';
import { buildTheme } from './build-theme';

export type Theme = ReturnType<typeof buildTheme>;

let last: { appearance: Appearance; isDark: boolean; scale: number; theme: Theme } | null = null;

// Every component asks for the theme, so it is built once per change, not once per component.
function themeFor(appearance: Appearance, isDark: boolean, scale: number): Theme {
  if (last?.appearance !== appearance || last.isDark !== isDark || last.scale !== scale) {
    last = { appearance, isDark, scale, theme: buildTheme(appearance, isDark, scale) };
  }
  return last.theme;
}

/** The only place components get colours, type, spacing and radius from. */
export function useTheme(): Theme {
  const appearance = useAppearance();
  const phone = useColorScheme();
  const { fontScale } = useWindowDimensions();
  const isDark = appearance.mode === 'phone' ? phone === 'dark' : appearance.mode === 'dark';
  return themeFor(appearance, isDark, fontScale);
}

type Styles = Record<string, ViewStyle | TextStyle | ImageStyle>;

/** Styles that depend on the theme, rebuilt only when it changes. `make` must be module level. */
export function useStyles<T extends Styles>(make: (theme: Theme) => T): T {
  const theme = useTheme();
  return useMemo(() => StyleSheet.create(make(theme)), [make, theme]);
}
