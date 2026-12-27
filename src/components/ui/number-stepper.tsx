import { Minus, Plus } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

type Props = {
  value: number;
  min: number;
  max: number;
  label: string;
  /** What the number counts, for screen readers. */
  unit?: string;
  onChange: (value: number) => void;
};

export function NumberStepper({ value, min, max, label, unit = 'posts for', onChange }: Props) {
  const { colors, type } = useTheme();
  const styles = useStyles(makeStyles);
  const step = (delta: number) => {
    const next = value + delta;
    const off = next < min || next > max;
    const Icon = delta < 0 ? Minus : Plus;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${delta < 0 ? 'Fewer' : 'More'} ${unit} ${label}`}
        disabled={off}
        onPress={() => onChange(next)}
        hitSlop={2}
        style={({ pressed }) => [styles.button, { opacity: off ? 0.35 : pressed ? 0.5 : 1 }]}>
        <Icon size={20} strokeWidth={1.75} color={colors.accent} />
      </Pressable>
    );
  };
  return (
    <View style={[styles.box, { backgroundColor: colors.tile }]}>
      {step(-1)}
      <Text style={[type.headline, styles.value, { color: colors.text }]}>{value}</Text>
      {step(1)}
    </View>
  );
}

const makeStyles = ({ radius, touch }: Theme) => ({
  box: { flexDirection: 'row', alignItems: 'center', height: 44, borderRadius: radius.button },
  button: { width: 44, height: touch, alignItems: 'center', justifyContent: 'center' },
  value: { minWidth: 22, textAlign: 'center', fontVariant: ['tabular-nums'] },
}) as const;
