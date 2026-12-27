import { router } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TAB_BAR_HEIGHT } from '@/theme/tokens';
import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

type Props = { title: string; back?: string; children: ReactNode };

/** A settings page below the first: back on the left, centred title. */
export function SettingsScreen({ title, back = 'Settings', children }: Props) {
  const { colors, type } = useTheme();
  const styles = useStyles(makeStyles);
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView behavior="padding" style={[styles.screen, { paddingTop: insets.top }]}>
      <View style={[styles.bar, { backgroundColor: colors.bar, borderColor: colors.line }]}>
        {/* Laid over the bar's left edge so the title stays in the middle. */}
        <Text
          accessibilityRole="header"
          numberOfLines={1}
          style={[type.headline, styles.title, { color: colors.text }]}>
          {title}
        </Text>
        <Pressable accessibilityRole="button" accessibilityLabel={back === 'Back' ? 'Back' : `Back to ${back}`} onPress={() => router.back()} style={styles.back}>
          <ChevronLeft size={22} strokeWidth={1.75} color={colors.accent} />
          <Text style={[type.body, { color: colors.accent }]}>{back}</Text>
        </Pressable>
      </View>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingTop: 12, paddingBottom: TAB_BAR_HEIGHT + insets.bottom + 24 }}>
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const makeStyles = ({ space, touch }: Theme) => ({
  screen: { flex: 1 },
  bar: { minHeight: 52, justifyContent: 'center', borderBottomWidth: 1 },
  title: { position: 'absolute', left: 112, right: 112, textAlign: 'center' },
  back: { alignSelf: 'flex-start', minHeight: touch, flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.s2 },
}) as const;
