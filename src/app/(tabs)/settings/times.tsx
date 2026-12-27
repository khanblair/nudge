import { format, parseISO, type Day } from 'date-fns';
import { Check } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { ActionSheet } from '@/components/ui/action-sheet';
import { Card } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { useQuery } from '@/data/changes';
import { getHaptics, getStreakRule, setHaptics, setStreakRule } from '@/data/preferences-repo';
import { getReminderSwitches, getReminderTimes, setReminderOn, setReminderTime } from '@/data/reminders-repo';
import { getWeekRules, setWeekStart } from '@/data/week-repo';
import type { ReminderKey } from '@/domain/setup';
import type { StreakRule } from '@/domain/streak';
import { chosenStart, dayName, lastDay, toLocalDate } from '@/domain/week';
import { Note, Row, SectionLabel } from '@/features/settings/rows';
import { attempt } from '@/features/settings/save';
import { SettingsScreen } from '@/features/settings/screen';
import { TimeSheet } from '@/features/setup/time-sheet';
import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

const WEEK_DAYS: Day[] = [1, 2, 3, 4, 5, 6, 0];

/** The summary is named after the last day of the week. */
function reminders(start: Day): { key: ReminderKey; label: string; day: string }[] {
  const last = dayName(lastDay(start));
  return [
    { key: 'daily', label: 'Daily reminder', day: '' },
    { key: 'followUp', label: 'Follow-up', day: '' },
    { key: 'summary', label: `${last} summary`, day: `${last.slice(0, 3)} ` },
  ];
}

const RULES: { key: StreakRule; label: string }[] = [
  { key: 'share', label: '80% of the weekly target' },
  { key: 'all', label: 'Every target met' },
  { key: 'platform', label: 'One streak per platform' },
];

function loadTimes() {
  return {
    times: getReminderTimes(),
    on: getReminderSwitches(),
    haptics: getHaptics(),
    rule: getStreakRule(),
    start: chosenStart(getWeekRules()),
    /** A first day that has been chosen but has not come yet. */
    pending: getWeekRules().find((change) => change.from > toLocalDate(new Date())),
  };
}

export default function Times() {
  const { colors, font, type } = useTheme();
  const styles = useStyles(makeStyles);
  const data = useQuery(loadTimes);
  const [editing, setEditing] = useState<ReminderKey | null>(null);
  const [pickingDay, setPickingDay] = useState(false);
  const list = reminders(data.start);
  const edited = list.find((r) => r.key === editing);
  return (
    <SettingsScreen title="Times and streak">
      <SectionLabel>Reminders</SectionLabel>
      <Card>
        {list.map(({ key, label, day }) => (
          <Row
            key={key}
            title={label}
            trailing={
              <View style={styles.controls}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${label} time, ${day}${data.times[key]}`}
                  onPress={() => setEditing(key)}
                  hitSlop={6}
                  style={[styles.time, { backgroundColor: colors.tile }]}>
                  <Text style={[type.body, font.semibold, { color: colors.text }]}>{`${day}${data.times[key]}`}</Text>
                </Pressable>
                <Switch value={data.on[key]} onChange={(on) => attempt(() => setReminderOn(key, on))} label={label} />
              </View>
            }
          />
        ))}
      </Card>
      <View style={styles.gap}>
        <Card>
          <Row
            title="Vibrate on log"
            trailing={
              <Switch value={data.haptics} onChange={(on) => attempt(() => setHaptics(on))} label="Vibrate on log" />
            }
          />
          <Row title="Week starts" value={dayName(data.start)} onPress={() => setPickingDay(true)} />
        </Card>
      </View>
      {data.pending && (
        <Note>{`Starts ${format(parseISO(data.pending.from), 'EEEE d MMMM')}. This week is cut or stretched to meet it.`}</Note>
      )}
      <SectionLabel>Streak rule</SectionLabel>
      <Card>
        {RULES.map(({ key, label }) => (
          <Row key={key} title={label} checked={data.rule === key} onPress={() => attempt(() => setStreakRule(key))} />
        ))}
      </Card>
      <Note>Changing the rule recalculates past weeks.</Note>
      {pickingDay && (
        <ActionSheet
          title="Week starts"
          actions={WEEK_DAYS.map((day) => ({
            key: String(day),
            label: dayName(day),
            icon: day === data.start ? (color) => <Check size={18} strokeWidth={2} color={color} /> : undefined,
          }))}
          onCancel={() => setPickingDay(false)}
          onPick={(key) => {
            setPickingDay(false);
            attempt(() => setWeekStart(Number(key) as Day));
          }}
        />
      )}
      {edited && (
        <TimeSheet
          title={edited.label}
          value={data.times[edited.key]}
          onCancel={() => setEditing(null)}
          onSet={(value) => {
            setEditing(null);
            attempt(() => setReminderTime(edited.key, value));
          }}
        />
      )}
    </SettingsScreen>
  );
}

const makeStyles = ({ v, radius, space }: Theme) => ({
  controls: { flexDirection: 'row', alignItems: 'center', gap: space.s2 },
  time: { minHeight: 40, justifyContent: 'center', borderRadius: radius.tile, paddingHorizontal: space.s3 },
  gap: { paddingTop: v(12) },
}) as const;
