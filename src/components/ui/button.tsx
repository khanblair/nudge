import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { radius, space, touch, type } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

type Props = {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'soft' | 'plain';
  disabled?: boolean;
  icon?: (color: string) => ReactNode;
};

export function Button({ label, onPress, variant = 'primary', disabled, icon }: Props) {
  const { colors } = useTheme();
  const look = {
    primary: { bg: colors.accent, fg: colors.onAccent },
    soft: { bg: colors.accentSoft, fg: colors.accent },
    plain: { bg: 'transparent', fg: colors.accent },
  }[variant];
  const bg = disabled ? colors.tile : look.bg;
  const fg = disabled ? colors.textMuted : look.fg;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, { backgroundColor: bg, opacity: pressed ? 0.7 : 1 }]}>
      {icon?.(fg)}
      <Text style={[type.button, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: touch,
    borderRadius: radius.button,
    paddingHorizontal: space.s4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.s2,
  },
});
