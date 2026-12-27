import { Check, X } from 'lucide-react-native';
import { Pressable, Text } from 'react-native';

import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

export function RemovableChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  const { colors, type } = useTheme();
  const styles = useStyles(makeStyles);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Remove ${label}`}
      onPress={onRemove}
      hitSlop={6}
      style={({ pressed }) => [
        styles.chip,
        {
          borderColor: colors.control,
          backgroundColor: pressed ? colors.accentSoft : colors.surface,
        },
      ]}>
      <Text style={[type.subheadline, { color: colors.text }]}>{label}</Text>
      <X size={14} strokeWidth={1.75} color={colors.text} />
    </Pressable>
  );
}

const makeStyles = ({ radius, space }: Theme) => ({
  chip: {
    minHeight: 36,
    paddingHorizontal: space.s3,
    borderWidth: 1,
    borderRadius: radius.full,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
}) as const;

/** A choice that can be on or off; on shows a tick, not only a colour. */
export function ChoiceChip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  const { colors, font, type } = useTheme();
  const styles = useStyles(makeStyles);
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      hitSlop={6}
      style={[
        styles.chip,
        {
          borderColor: selected ? colors.accent : colors.control,
          backgroundColor: selected ? colors.accentSoft : colors.surface,
        },
      ]}>
      {selected && <Check size={14} strokeWidth={2} color={colors.accent} />}
      <Text style={[type.subheadline, { color: selected ? colors.accent : colors.text }, selected && font.semibold]}>
        {label}
      </Text>
    </Pressable>
  );
}
