import { useColorScheme } from 'react-native';

import { dark, light } from './tokens';

export function useTheme() {
  const isDark = useColorScheme() === 'dark';
  return { isDark, colors: isDark ? dark : light };
}
