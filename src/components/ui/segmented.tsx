import { Pressable, Text, View } from 'react-native';

import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

type Props<K extends string> = {
  options: { key: K; label: string }[];
  value: K;
  onChange: (key: K) => void;
};

/** A row of choices with the chosen one raised, frame 5.1. */
export function Segmented<K extends string>({ options, value, onChange }: Props<K>) {
  const { colors, font, type } = useTheme();
  const styles = useStyles(makeStyles);
  return (
    <View style={[styles.track, { backgroundColor: colors.line }]}>
      {options.map((option) => {
        const chosen = option.key === value;
        return (
          <Pressable
            key={option.key}
            accessibilityRole="button"
            accessibilityState={{ selected: chosen }}
            onPress={() => onChange(option.key)}
            hitSlop={{ top: 6, bottom: 6 }}
            style={[styles.option, chosen && [styles.chosen, { backgroundColor: colors.surface }]]}>
            <Text style={[type.footnote, { color: colors.text }, chosen && { fontFamily: font.semibold }]}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const makeStyles = ({ radius }: Theme) => ({
  track: { flexDirection: 'row', gap: 2, padding: 2, borderRadius: radius.tile },
  option: { flex: 1, minHeight: 36, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  chosen: { boxShadow: '0px 1px 3px rgba(0,0,0,0.14)' },
}) as const;
