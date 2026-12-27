import { Plus } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ChoiceChip, RemovableChip } from '@/components/ui/chip';
import { useQuery } from '@/data/changes';
import { getGoals, getStyles, setGoals, setStyles } from '@/data/preferences-repo';
import { getNiches, saveNiches } from '@/data/progress-repo';
import { GOALS, STYLES, toggled } from '@/domain/preferences';
import { addNiche } from '@/domain/setup';
import { Field } from '@/features/logging/field';
import { Note, Row, SectionLabel } from '@/features/settings/rows';
import { attempt } from '@/features/settings/save';
import { SettingsScreen } from '@/features/settings/screen';
import { useStyles, type Theme } from '@/theme/use-theme';

function AddNiche({ niches }: { niches: string[] }) {
  const styles = useStyles(makeStyles);
  const [text, setText] = useState<string | null>(null);
  const add = () => {
    if (text?.trim()) attempt(() => saveNiches(addNiche(niches, text)));
    setText(null);
  };
  if (text === null) {
    return (
      <View style={styles.center}>
        <Button
          variant="plain"
          label="Add niche"
          icon={(color) => <Plus size={18} strokeWidth={1.75} color={color} />}
          onPress={() => setText('')}
        />
      </View>
    );
  }
  return (
    <View style={styles.field}>
      <Field
        label="Niche"
        value={text}
        onChangeText={setText}
        onSubmitEditing={add}
        returnKeyType="done"
        maxLength={40}
        autoFocus
        placeholder="Type a topic"
      />
      <Button variant="soft" label="Add" onPress={add} />
    </View>
  );
}

function loadStyle() {
  return { niches: getNiches(), goals: getGoals(), styles: getStyles() };
}

export default function Niches() {
  const styles = useStyles(makeStyles);
  const data = useQuery(loadStyle);
  const [refused, setRefused] = useState(false);
  const remove = (name: string) => {
    setRefused(data.niches.length === 1);
    if (data.niches.length > 1) attempt(() => saveNiches(data.niches.filter((n) => n !== name)));
  };
  return (
    <SettingsScreen title="Niches and style">
      <SectionLabel>Niches</SectionLabel>
      <View style={styles.chips}>
        {data.niches.map((name) => (
          <RemovableChip key={name} label={name} onRemove={() => remove(name)} />
        ))}
      </View>
      {refused && <Note>Keep at least one niche.</Note>}
      <AddNiche niches={data.niches} />
      <SectionLabel>Goals</SectionLabel>
      <View style={styles.chips}>
        {GOALS.map((goal) => (
          <ChoiceChip
            key={goal}
            label={goal}
            selected={data.goals.includes(goal)}
            onPress={() => attempt(() => setGoals(toggled(data.goals, goal)))}
          />
        ))}
      </View>
      <SectionLabel>Style</SectionLabel>
      <View style={styles.chips}>
        {STYLES.map((style) => (
          <ChoiceChip
            key={style}
            label={style}
            selected={data.styles.includes(style)}
            onPress={() => attempt(() => setStyles(toggled(data.styles, style)))}
          />
        ))}
      </View>
      <View style={styles.language}>
        <Card>
          <Row title="Language" value="English" />
        </Card>
      </View>
    </SettingsScreen>
  );
}

const makeStyles = ({ v, space }: Theme) => ({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s2, paddingHorizontal: space.s4 },
  center: { alignItems: 'center', paddingTop: v(4) },
  field: { paddingHorizontal: space.s4, paddingTop: v(12), gap: space.s2 },
  language: { paddingTop: v(14) },
}) as const;
