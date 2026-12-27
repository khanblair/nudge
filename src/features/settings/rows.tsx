import { Check, ChevronRight, type LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, Text, View, type TextStyle } from 'react-native';

import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

export function SectionLabel({ children }: { children: string }) {
  const { colors, type } = useTheme();
  const styles = useStyles(makeStyles);
  return (
    <Text accessibilityRole="header" style={[type.footnote, styles.label, { color: colors.textMuted }]}>
      {children}
    </Text>
  );
}

/** A short line under a card that says what a setting does. */
export function Note({ children }: { children: string }) {
  const { colors, type } = useTheme();
  const styles = useStyles(makeStyles);
  return <Text style={[type.footnote, styles.note, { color: colors.textMuted }]}>{children}</Text>;
}

type Props = {
  title: string;
  /** Used by the font list, which draws each name in its own font. */
  titleStyle?: TextStyle;
  subtitle?: string;
  icon?: LucideIcon;
  value?: string;
  /** Marks the chosen row of a list of choices. */
  checked?: boolean;
  onPress?: () => void;
  trailing?: ReactNode;
};

/** One row of a settings card. A row that opens something shows a chevron. */
export function Row({ title, titleStyle, subtitle, icon: Icon, value, checked, onPress, trailing }: Props) {
  const { colors, type } = useTheme();
  const styles = useStyles(makeStyles);
  const chevron = !!onPress && checked === undefined;
  return (
    <Pressable
      accessible={!!onPress}
      accessibilityRole={onPress ? (checked === undefined ? 'button' : 'radio') : undefined}
      accessibilityState={checked === undefined ? undefined : { checked }}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.accentSoft }]}>
      {Icon && (
        <View style={[styles.tile, { backgroundColor: colors.tile }]}>
          <Icon size={18} strokeWidth={1.75} color={colors.text} />
        </View>
      )}
      <View style={styles.text}>
        <Text style={[type.body, { color: colors.text }, titleStyle]}>{title}</Text>
        {!!subtitle && <Text style={[type.footnote, { color: colors.textMuted }]}>{subtitle}</Text>}
      </View>
      {value !== undefined && <Text style={[type.body, styles.value, { color: colors.textMuted }]}>{value}</Text>}
      {trailing}
      {checked && <Check size={20} strokeWidth={2} color={colors.accent} />}
      {chevron && <ChevronRight size={18} strokeWidth={1.75} color={colors.textMuted} />}
    </Pressable>
  );
}

const makeStyles = ({ v, sz, radius, space, touch }: Theme) => ({
  label: { paddingTop: v(10), paddingHorizontal: space.s8, paddingBottom: v(6) },
  note: { paddingTop: v(8), paddingHorizontal: space.s8 },
  row: {
    minHeight: Math.max(touch, v(56)),
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s3,
    paddingVertical: v(6),
    paddingHorizontal: space.s4,
  },
  tile: { width: sz(32), height: sz(32), borderRadius: radius.tile, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1 },
  value: { flexShrink: 1, textAlign: 'right' },
}) as const;
