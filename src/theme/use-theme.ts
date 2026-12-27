import { useMemo } from 'react';
import { StyleSheet, useColorScheme, type ImageStyle, type TextStyle, type ViewStyle } from 'react-native';

import { dark, font, gold, light, radius, space, touch, type } from './tokens';

const shared = { font, type, radius, space, touch, gold };
const lightTheme = { ...shared, isDark: false, colors: light };
const darkTheme = { ...shared, isDark: true, colors: dark };

export type Theme = typeof lightTheme;

/**
 * The only place components get colours, type, spacing and radius from.
 * Appearance settings (T1.6) will build the theme here.
 */
export function useTheme(): Theme {
  return useColorScheme() === 'dark' ? darkTheme : lightTheme;
}

type Styles = Record<string, ViewStyle | TextStyle | ImageStyle>;

/** Styles that depend on the theme, rebuilt only when it changes. `make` must be module level. */
export function useStyles<T extends Styles>(make: (theme: Theme) => T): T {
  const theme = useTheme();
  return useMemo(() => StyleSheet.create(make(theme)), [make, theme]);
}
