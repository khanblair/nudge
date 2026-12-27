import { Stack } from 'expo-router';

import { useTheme } from '@/theme/use-theme';

/** Settings pages open inside the tab, so the tab bar stays. */
export default function SettingsLayout() {
  const { colors } = useTheme();
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }} />;
}
