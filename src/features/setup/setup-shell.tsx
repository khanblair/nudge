import type { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

export const STEP_COUNT = 4;

type Props = {
  step: number;
  title: string;
  description: string;
  footer: ReactNode;
  hint?: string | null;
  children: ReactNode;
};

/** One setup page: progress bar, large title, content and a bottom action. */
export function SetupShell({ step, title, description, footer, hint, children }: Props) {
  const { colors, space, type } = useTheme();
  const styles = useStyles(makeStyles);
  const insets = useSafeAreaInsets();
  const muted = { color: colors.textMuted };
  return (
    <KeyboardAvoidingView behavior="padding" style={[styles.screen, { paddingTop: insets.top }]}>
      <View style={styles.progress}>
        <View style={styles.bars}>
          {Array.from({ length: STEP_COUNT }, (_, i) => (
            <View key={i} style={[styles.bar, { backgroundColor: i <= step ? colors.accent : colors.line }]} />
          ))}
        </View>
        <Text style={[type.footnote, styles.count, muted]}>{`Step ${step + 1} of ${STEP_COUNT}`}</Text>
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <Text accessibilityRole="header" style={[type.largeTitle, styles.title, { color: colors.text }]}>
          {title}
        </Text>
        <Text style={[type.subheadline, styles.description, muted]}>{description}</Text>
        {children}
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: Math.max(28, insets.bottom + space.s2) }]}>
        {!!hint && (
          <Text accessibilityLiveRegion="polite" style={[type.footnote, styles.hint, muted]}>
            {hint}
          </Text>
        )}
        {footer}
      </View>
    </KeyboardAvoidingView>
  );
}

const makeStyles = ({ v, space }: Theme) => ({
  screen: { flex: 1 },
  progress: { paddingTop: v(space.s2), paddingHorizontal: space.s4 },
  bars: { flexDirection: 'row', gap: 6 },
  bar: { flex: 1, height: 4, borderRadius: 2 },
  count: { paddingTop: v(space.s2) },
  content: { paddingBottom: v(space.s4) },
  title: { paddingTop: v(space.s1), paddingHorizontal: space.s4, paddingBottom: v(10) },
  description: { paddingHorizontal: space.s4, paddingBottom: v(space.s3) },
  footer: { paddingHorizontal: space.s4, paddingTop: v(space.s2), gap: space.s2 },
  hint: { textAlign: 'center' },
}) as const;
