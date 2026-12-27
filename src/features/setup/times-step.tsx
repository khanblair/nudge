import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Card } from '@/components/ui/card';
import type { ReminderKey, SetupDraft } from '@/domain/setup';
import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

import { TimeSheet } from './time-sheet';

const ROWS: { key: ReminderKey; title: string; note: string }[] = [
  { key: 'daily', title: 'Daily reminder', note: 'Names what is behind' },
  { key: 'followUp', title: 'Follow-up', note: 'Only if you are behind' },
  { key: 'summary', title: 'Sunday summary', note: 'Posts against targets' },
];

type Props = { times: SetupDraft['times']; onChange: (times: SetupDraft['times']) => void };

/** Step 4: frames 1.6 and 1.7. */
export function TimesStep({ times, onChange }: Props) {
  const { colors, type } = useTheme();
  const styles = useStyles(makeStyles);
  const [editing, setEditing] = useState<ReminderKey | null>(null);
  const row = ROWS.find((r) => r.key === editing);
  return (
    <>
      <Card>
        {ROWS.map((r) => (
          <View key={r.key} style={styles.row}>
            <View style={styles.text}>
              <Text style={[type.body, { color: colors.text }]}>{r.title}</Text>
              <Text style={[type.footnote, { color: colors.textMuted }]}>{r.note}</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${r.title} time, ${times[r.key]}`}
              hitSlop={4}
              onPress={() => setEditing(r.key)}
              style={({ pressed }) => [styles.time, { backgroundColor: pressed ? colors.accentSoft : colors.tile }]}>
              <Text style={[type.headline, styles.digits, { color: colors.text }]}>{times[r.key]}</Text>
            </Pressable>
          </View>
        ))}
      </Card>
      {row && (
        <TimeSheet
          title={row.title}
          value={times[row.key]}
          onCancel={() => setEditing(null)}
          onSet={(value) => {
            onChange({ ...times, [row.key]: value });
            setEditing(null);
          }}
        />
      )}
    </>
  );
}

const makeStyles = ({ v, space, radius }: Theme) => ({
  row: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s3,
    paddingVertical: v(space.s1),
    paddingLeft: space.s4,
    paddingRight: space.s3,
  },
  text: { flex: 1 },
  time: { minHeight: 40, paddingHorizontal: 14, borderRadius: radius.tile, justifyContent: 'center' },
  digits: { fontVariant: ['tabular-nums'] },
}) as const;
