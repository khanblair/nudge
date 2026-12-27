import { useState } from 'react';
import { Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Sheet } from '@/components/ui/sheet';
import { blankQuestion, fillParts } from '@/domain/blanks';
import { Field } from '@/features/logging/field';
import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

type Props = {
  blanks: string[];
  /** The text the preview shows. */
  text: string;
  onCancel: () => void;
  onDone: (values: Record<string, string>) => void;
};

/** One input per blank with a preview, frame 7.2. */
export function FillSheet({ blanks, text, onCancel, onDone }: Props) {
  const { colors, font, type } = useTheme();
  const styles = useStyles(makeStyles);
  const [values, setValues] = useState<Record<string, string>>({});
  const missing = blanks.some((name) => !values[name]?.trim());
  return (
    <Sheet title="Fill the blanks" onCancel={onCancel}>
      <View style={styles.body}>
        {blanks.map((name) => (
          <Field
            key={name}
            label={blankQuestion(name)}
            value={values[name] ?? ''}
            onChangeText={(value) => setValues((old) => ({ ...old, [name]: value }))}
          />
        ))}
        <View style={[styles.preview, { backgroundColor: colors.surface, borderColor: colors.line }]}>
          <Text style={[type.caption, { color: colors.textMuted }]}>Preview</Text>
          <Text style={[type.body, { color: colors.text }]}>
            {fillParts(text, values).map((part, index) => (
              <Text key={index} style={part.filled && font.bold}>
                {part.text}
              </Text>
            ))}
          </Text>
        </View>
        <Button label="Use idea" disabled={missing} onPress={() => onDone(values)} />
      </View>
    </Sheet>
  );
}

const makeStyles = ({ v, radius, space }: Theme) => ({
  body: { paddingHorizontal: space.s4, gap: v(12) },
  preview: { borderWidth: 1, borderRadius: radius.card, padding: space.s3, gap: v(4) },
}) as const;
