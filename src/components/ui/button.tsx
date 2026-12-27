import type { ReactNode } from 'react';
import { Pressable, Text } from 'react-native';

import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

type Props = {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'soft' | 'plain';
  disabled?: boolean;
  /** For actions that remove something. */
  danger?: boolean;
  icon?: (color: string) => ReactNode;
};

export function Button({ label, onPress, variant = 'primary', disabled, danger, icon }: Props) {
  const { colors, type } = useTheme();
  const styles = useStyles(makeStyles);
  const look = {
    primary: { bg: colors.accent, fg: colors.onAccent },
    soft: { bg: colors.accentSoft, fg: colors.accent },
    plain: { bg: 'transparent', fg: colors.accent },
  }[variant];
  const bg = disabled ? colors.tile : look.bg;
  const fg = disabled ? colors.textMuted : danger ? colors.danger : look.fg;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={{ top: 4, bottom: 4 }}
      style={({ pressed }) => [styles.button, { backgroundColor: bg, opacity: pressed ? 0.7 : 1 }]}>
      {icon?.(fg)}
      <Text style={[type.button, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

const makeStyles = ({ radius, space, buttonHeight }: Theme) => ({
  button: {
    minHeight: buttonHeight,
    borderRadius: radius.button,
    paddingHorizontal: space.s4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.s2,
  },
}) as const;
