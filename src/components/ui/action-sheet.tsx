import type { ReactNode } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import Animated, { FadeIn, SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

export type Action = { key: string; label: string; icon?: (color: string) => ReactNode };

type Props = { title: string; actions: Action[]; onPick: (key: string) => void; onCancel: () => void };

/** Short choice list with a separate Cancel, frame 3.4. */
export function ActionSheet({ title, actions, onPick, onCancel }: Props) {
  const { colors, type } = useTheme();
  const styles = useStyles(makeStyles);
  const insets = useSafeAreaInsets();
  const line = <View style={[styles.line, { backgroundColor: colors.line }]} />;
  return (
    <Modal transparent statusBarTranslucent navigationBarTranslucent onRequestClose={onCancel}>
      <Animated.View entering={FadeIn.duration(200)} style={styles.backdrop}>
        <Pressable style={styles.fill} onPress={onCancel} accessibilityLabel="Close" />
      </Animated.View>
      <Animated.View
        entering={SlideInDown.duration(280)}
        style={[styles.wrap, { bottom: insets.bottom + 8, top: insets.top + 8 }]}
        pointerEvents="box-none">
        <View style={[styles.group, { backgroundColor: colors.bar }]}>
          <Text accessibilityRole="header" style={[type.footnote, styles.title, { color: colors.textMuted }]}>
            {title}
          </Text>
          <ScrollView bounces={false}>
            {actions.map((action) => (
              <View key={action.key}>
                {line}
                <Pressable
                  accessibilityRole="button"
                  onPress={() => onPick(action.key)}
                  style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.accentSoft }]}>
                  {action.icon?.(colors.accent)}
                  <Text style={[type.body, { color: colors.accent }]}>{action.label}</Text>
                </Pressable>
              </View>
            ))}
          </ScrollView>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={onCancel}
          style={[styles.cancel, { backgroundColor: colors.surface }]}>
          <Text style={[type.headline, { color: colors.accent }]}>Cancel</Text>
        </Pressable>
      </Animated.View>
    </Modal>
  );
}

const makeStyles = ({ radius, space, font }: Theme) => ({
  backdrop: { position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.34)' },
  fill: { flex: 1 },
  wrap: { position: 'absolute', left: space.s2, right: space.s2, justifyContent: 'flex-end', gap: space.s2 },
  group: { flexShrink: 1, borderRadius: radius.button, overflow: 'hidden' },
  title: { minHeight: 44, textAlign: 'center', textAlignVertical: 'center', fontFamily: font.semibold },
  line: { height: 1 },
  row: { minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  cancel: { minHeight: 56, borderRadius: radius.button, alignItems: 'center', justifyContent: 'center' },
}) as const;
