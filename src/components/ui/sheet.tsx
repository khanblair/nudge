import type { ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { radius, space, touch, type } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

type Props = { title: string; onCancel: () => void; children: ReactNode };

/** Bottom panel with a grabber, a Cancel action and a centred title. */
export function Sheet({ title, onCancel, children }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Modal transparent statusBarTranslucent navigationBarTranslucent onRequestClose={onCancel}>
      <Animated.View entering={FadeIn.duration(200)} style={styles.backdrop}>
        <Pressable style={styles.fill} onPress={onCancel} accessibilityLabel="Close" />
      </Animated.View>
      <Animated.View
        entering={SlideInDown.duration(280)}
        style={[
          styles.panel,
          { backgroundColor: colors.bg, paddingBottom: Math.max(space.s4, insets.bottom + 4) },
        ]}>
        <View style={[styles.grabber, { backgroundColor: colors.control }]} />
        <View style={styles.header}>
          <Pressable accessibilityRole="button" onPress={onCancel} style={styles.side}>
            <Text style={[type.button, { color: colors.accent }]}>Cancel</Text>
          </Pressable>
          <Text accessibilityRole="header" style={[type.headline, styles.title, { color: colors.text }]}>
            {title}
          </Text>
          <View style={styles.side} />
        </View>
        {children}
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.34)' },
  fill: { flex: 1 },
  panel: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopLeftRadius: radius.card,
    borderTopRightRadius: radius.card,
    boxShadow: '0px -8px 24px rgba(0,0,0,0.16)',
  },
  grabber: { width: 36, height: 5, borderRadius: 3, alignSelf: 'center', marginTop: space.s2 },
  header: { flexDirection: 'row', alignItems: 'center', minHeight: touch, paddingHorizontal: space.s2 },
  side: { width: 80, minHeight: touch, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, textAlign: 'center' },
});
