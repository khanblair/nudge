import { Redirect } from 'expo-router';
import { StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { isIntroSeen, isSetupDone } from '@/data/setup-repo';
import { space, type } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

/** Sends a new install to the intro. Home itself is built in Phase 2. */
export default function Home() {
  const { colors } = useTheme();
  if (!isSetupDone()) return <Redirect href={isIntroSeen() ? '/setup' : '/intro'} />;
  return (
    <SafeAreaView style={styles.screen}>
      <Text accessibilityRole="header" style={[type.largeTitle, { color: colors.text }]}>
        Home
      </Text>
      <Text style={[type.body, { color: colors.textMuted }]}>Setup is saved. Home is not built yet.</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: space.s4, gap: space.s2 },
});
