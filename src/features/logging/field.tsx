import { useState } from 'react';
import { Text, TextInput, View, type TextInputProps } from 'react-native';

import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

type Props = TextInputProps & {
  label: string;
  /** Shown under the input, for a length limit. */
  count?: { text: string; over: boolean };
};

/** Labelled text input with an accent border while typing, frame 3.3. */
export function Field({ label, multiline, count, ...input }: Props) {
  const { colors, type } = useTheme();
  const styles = useStyles(makeStyles);
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.field}>
      <Text style={[type.footnote, styles.label, { color: colors.textMuted }]}>{label}</Text>
      <TextInput
        {...input}
        accessibilityLabel={label}
        multiline={multiline}
        placeholderTextColor={colors.textMuted}
        cursorColor={colors.accent}
        selectionColor={colors.accent}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[
          type.body,
          styles.input,
          multiline && styles.tall,
          { color: colors.text, backgroundColor: colors.surface },
          { borderColor: focused ? colors.accent : colors.control, borderWidth: focused ? 2 : 1 },
        ]}
      />
      {count && (
        <Text
          accessibilityLiveRegion={count.over ? 'polite' : 'none'}
          style={[type.footnote, styles.count, { color: count.over ? colors.danger : colors.textMuted }]}>
          {count.text}
        </Text>
      )}
    </View>
  );
}

const makeStyles = ({ v, radius, space, touch }: Theme) => ({
  field: { gap: space.s1 },
  label: { paddingHorizontal: space.s1 },
  input: { minHeight: touch, borderRadius: radius.button, paddingHorizontal: 14, paddingVertical: v(space.s3) },
  // A long text scrolls inside the box, so Save stays in reach.
  tall: { minHeight: 70, maxHeight: 160, textAlignVertical: 'top' },
  count: { textAlign: 'right', paddingHorizontal: space.s1 },
}) as const;
