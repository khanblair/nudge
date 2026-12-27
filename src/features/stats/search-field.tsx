import { CircleX, Search } from 'lucide-react-native';
import { Pressable, TextInput, View } from 'react-native';

import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

type Props = { value: string; onChange: (text: string) => void; label?: string };

export function SearchField({ value, onChange, label = 'Search posts' }: Props) {
  const { colors, type } = useTheme();
  const styles = useStyles(makeStyles);
  return (
    <View style={[styles.field, { backgroundColor: colors.line }]}>
      <Search size={18} strokeWidth={1.75} color={colors.textMuted} />
      <TextInput
        accessibilityLabel={label}
        placeholder="Search"
        placeholderTextColor={colors.textMuted}
        value={value}
        onChangeText={onChange}
        autoCorrect={false}
        returnKeyType="search"
        style={[type.body, styles.input, { color: colors.text }]}
      />
      {value !== '' && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          onPress={() => onChange('')}
          style={styles.clear}>
          <CircleX size={18} strokeWidth={1.75} color={colors.textMuted} />
        </Pressable>
      )}
    </View>
  );
}

const makeStyles = ({ v, radius, space, touch }: Theme) => ({
  field: {
    marginHorizontal: space.s4,
    minHeight: touch,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s2,
    paddingLeft: space.s3,
    borderRadius: radius.tile,
  },
  input: { flex: 1, paddingVertical: v(space.s2), lineHeight: undefined },
  clear: { width: touch, height: touch, alignItems: 'center', justifyContent: 'center' },
}) as const;
