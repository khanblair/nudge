import { Modal, Pressable, Text, View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';

import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

type Props = {
  title: string;
  body: string;
  cancel: string;
  confirm: string;
  /** For a choice that removes something. */
  danger?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

/** Centred alert with two choices, frame 3.5. */
export function ConfirmDialog({ title, body, cancel, confirm, danger, onCancel, onConfirm }: Props) {
  const { colors, font, type } = useTheme();
  const styles = useStyles(makeStyles);
  const choice = (label: string, onPress: () => void, strong: boolean) => (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.choice,
        strong && { borderLeftWidth: 1, borderColor: colors.line },
        pressed && { backgroundColor: colors.accentSoft },
      ]}>
      <Text style={[type.body, { color: strong && danger ? colors.danger : colors.accent }, strong && { ...font.semibold }]}>
        {label}
      </Text>
    </Pressable>
  );
  return (
    <Modal transparent statusBarTranslucent navigationBarTranslucent onRequestClose={onCancel}>
      <Animated.View entering={FadeIn.duration(200)} style={styles.backdrop}>
        <Animated.View
          entering={ZoomIn.duration(200)}
          accessibilityViewIsModal
          style={[styles.box, { backgroundColor: colors.surface }]}>
          <View style={styles.text}>
            <Text accessibilityRole="header" style={[type.headline, styles.center, { color: colors.text }]}>
              {title}
            </Text>
            <Text style={[type.footnote, styles.center, { color: colors.text }]}>{body}</Text>
          </View>
          <View style={[styles.choices, { borderColor: colors.line }]}>
            {choice(cancel, onCancel, false)}
            {choice(confirm, onConfirm, true)}
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const makeStyles = ({ v, radius, space, touch }: Theme) => ({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.34)',
  },
  box: { width: 280, borderRadius: radius.button, overflow: 'hidden', boxShadow: '0px 8px 24px rgba(0,0,0,0.18)' },
  text: { paddingTop: v(20), paddingHorizontal: space.s4, paddingBottom: v(space.s4), gap: 6 },
  center: { textAlign: 'center' },
  choices: { flexDirection: 'row', borderTopWidth: 1 },
  choice: { flex: 1, minHeight: touch, alignItems: 'center', justifyContent: 'center' },
}) as const;
