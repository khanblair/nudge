import { X } from 'lucide-react-native';
import { Pressable, StyleSheet, Text } from 'react-native';

import { radius, space, type } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

export function RemovableChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  const { colors } = useTheme();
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

const styles = StyleSheet.create({
  chip: {
    minHeight: 36,
    paddingHorizontal: space.s3,
    borderWidth: 1,
    borderRadius: radius.full,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
});
