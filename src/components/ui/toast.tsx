import type { LucideIcon } from 'lucide-react-native';
import { useEffect } from 'react';
import { Pressable, Text } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';

import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

export type ToastAction = { label: string; onPress: () => void };

type Props = {
  message: string;
  icon: LucideIcon;
  actions?: ToastAction[];
  bottom: number;
  onDone: () => void;
};

const SHOWN_MS = 5000;

/** Pill above the tab bar that leaves on its own, frame 2.5. */
export function Toast({ message, icon: Icon, actions, bottom, onDone }: Props) {
  const { colors, type, font } = useTheme();
  const styles = useStyles(makeStyles);
  useEffect(() => {
    const timer = setTimeout(onDone, SHOWN_MS);
    return () => clearTimeout(timer);
    // Each new toast passes a new action list, so it gets the full time again.
  }, [message, actions, onDone]);
  const strong = [type.subheadline, { fontFamily: font.semibold }];
  return (
    <Animated.View
      entering={FadeInDown.duration(200)}
      exiting={FadeOutDown.duration(150)}
      accessibilityLiveRegion="polite"
      style={[styles.toast, { bottom, backgroundColor: colors.surface, borderColor: colors.line }]}>
      <Icon size={18} strokeWidth={2} color={colors.success} />
      <Text style={[strong, styles.message, { color: colors.text }]}>{message}</Text>
      {actions?.map((action) => (
        <Pressable key={action.label} accessibilityRole="button" onPress={action.onPress} style={styles.action}>
          <Text style={[strong, { color: colors.accent }]}>{action.label}</Text>
        </Pressable>
      ))}
    </Animated.View>
  );
}

const makeStyles = ({ space, touch }: Theme) => ({
  toast: {
    position: 'absolute',
    left: space.s3,
    right: space.s3,
    minHeight: 52,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'flex-end',
    columnGap: space.s2,
    paddingLeft: 18,
    paddingRight: space.s2,
    borderWidth: 1,
    borderRadius: 26,
    boxShadow: '0px 8px 24px rgba(0,0,0,0.14)',
  },
  message: { flexGrow: 1 },
  action: { minHeight: touch, paddingHorizontal: 10, justifyContent: 'center' },
}) as const;
