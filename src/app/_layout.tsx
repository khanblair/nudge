import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ShareIn } from '@/features/ideas/share-in';
import { getAppearance } from '@/theme/appearance-store';
import { loadFonts } from '@/theme/fonts';
import { useTheme } from '@/theme/use-theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { colors, isDark } = useTheme();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const { appFont, titleFont } = getAppearance();
    // A font that fails to load leaves the phone font, which is still readable.
    loadFonts(appFont, titleFont)
      .catch((error) => console.warn('Fonts not loaded', error))
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;
  return (
    <SafeAreaProvider>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'fade',
          contentStyle: { backgroundColor: colors.bg },
        }}
      />
      <ShareIn />
    </SafeAreaProvider>
  );
}
