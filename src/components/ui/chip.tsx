import { X } from 'lucide-react-native';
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
