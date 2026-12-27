import { Plus } from 'lucide-react-native';
import { Text, TextInput, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { RemovableChip } from '@/components/ui/chip';
import { addNiche } from '@/domain/setup';
import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

type Props = {
  niches: string[];
  onChange: (niches: string[]) => void;
  text: string;
  onText: (text: string) => void;
};

/** Step 2: frames 1.3 and 1.4. */
export function NichesStep({ niches, onChange, text, onText }: Props) {
  const { colors, type } = useTheme();
  const styles = useStyles(makeStyles);
  const add = () => {
    onChange(addNiche(niches, text));
    onText('');
  };
  return (
    <>
      {niches.length > 0 && (
        <View style={styles.chips}>
          {niches.map((n) => (
            <RemovableChip key={n} label={n} onRemove={() => onChange(niches.filter((x) => x !== n))} />
          ))}
        </View>
      )}
      <View style={styles.field}>
        <Text style={[type.footnote, styles.label, { color: colors.textMuted }]}>Niche</Text>
        <TextInput
          accessibilityLabel="Niche"
          value={text}
          onChangeText={onText}
          onSubmitEditing={add}
          submitBehavior="submit"
          returnKeyType="done"
          maxLength={40}
          placeholder="Type a topic, then tap Add"
          placeholderTextColor={colors.textMuted}
          selectionColor={colors.accent}
          style={[
            type.body,
            styles.input,
            { color: colors.text, borderColor: colors.control, backgroundColor: colors.surface },
          ]}
        />
      </View>
      <View style={styles.add}>
        <Button
          label="Add niche"
          variant="soft"
          disabled={!text.trim() && niches.length === 0}
          onPress={add}
          icon={(color) => <Plus size={18} strokeWidth={1.75} color={color} />}
        />
      </View>
    </>
  );
}

const makeStyles = ({ v, space, radius, touch }: Theme) => ({
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.s2,
    paddingHorizontal: space.s4,
    paddingBottom: v(space.s3),
  },
  field: { paddingHorizontal: space.s4, gap: space.s1 },
  label: { paddingHorizontal: space.s1 },
  input: {
    minHeight: touch,
    paddingVertical: v(space.s3),
    paddingHorizontal: 14,
    borderWidth: 1,
    borderRadius: radius.button,
  },
  add: { paddingTop: v(space.s2), paddingHorizontal: space.s4 },
}) as const;
