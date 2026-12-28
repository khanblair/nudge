import type { Day } from 'date-fns';
import { CalendarPlus } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { ActionSheet } from '@/components/ui/action-sheet';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Sheet } from '@/components/ui/sheet';
import { ROW, WheelPicker } from '@/components/ui/wheel-picker';
import { formatTime, MINUTE_STEP, platformName, type PlatformId } from '@/domain/setup';
import { dayName } from '@/domain/week';
import { Note, Row } from '@/features/settings/rows';
import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

const two = (n: number) => String(n).padStart(2, '0');
const DAYS: Day[] = [1, 2, 3, 4, 5, 6, 0];
const DAY_NAMES = DAYS.map((day) => dayName(day).slice(0, 3));
const HOURS = Array.from({ length: 24 }, (_, i) => two(i));
const MINUTES = Array.from({ length: 60 / MINUTE_STEP }, (_, i) => two(i * MINUTE_STEP));

export type NewSlot = { platformId: PlatformId; weekday: Day; time: string };

type Props = {
  platforms: PlatformId[];
  busy: boolean;
  onCancel: () => void;
  onAdd: (slot: NewSlot) => void;
};

/** Platform, day and time of a weekly slot, frame 11.7. */
export function SlotSheet({ platforms, busy, onCancel, onAdd }: Props) {
  const { colors } = useTheme();
  const styles = useStyles(makeStyles);
  const [platformId, setPlatformId] = useState(platforms[0]);
  // Tuesday at 18:00.
  const [day, setDay] = useState(1);
  const [hour, setHour] = useState(18);
  const [minute, setMinute] = useState(0);
  const [picking, setPicking] = useState(false);

  // Shown in place of the sheet: two stacked modals do not behave on Android.
  if (picking) {
    return (
      <ActionSheet
        title="Platform"
        actions={platforms.map((id) => ({ key: id, label: platformName(id) }))}
        onCancel={() => setPicking(false)}
        onPick={(key) => {
          setPlatformId(key as PlatformId);
          setPicking(false);
        }}
      />
    );
  }
  return (
    <Sheet title="Add a posting slot" onCancel={onCancel}>
      <Card>
        <Row title="Platform" value={platformName(platformId)} onPress={() => setPicking(true)} />
      </Card>
      <View style={[styles.box, { backgroundColor: colors.surface, borderColor: colors.line }]}>
        <View style={[styles.band, { backgroundColor: colors.tile }]} />
        <WheelPicker label="Day" items={DAY_NAMES} index={day} onChange={setDay} />
        <WheelPicker label="Hour" items={HOURS} index={hour} onChange={setHour} />
        <WheelPicker label="Minute" items={MINUTES} index={minute} onChange={setMinute} />
      </View>
      <Note>Repeats every week.</Note>
      <View style={styles.action}>
        <Button
          label={busy ? 'Adding' : 'Add slot'}
          disabled={busy}
          icon={(color) => <CalendarPlus size={18} strokeWidth={1.75} color={color} />}
          onPress={() => onAdd({ platformId, weekday: DAYS[day], time: formatTime(hour, minute * MINUTE_STEP) })}
        />
      </View>
    </Sheet>
  );
}

const makeStyles = ({ v, space, radius }: Theme) => ({
  box: {
    marginHorizontal: space.s4,
    marginTop: v(space.s3),
    borderWidth: 1,
    borderRadius: radius.card,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: space.s2,
    overflow: 'hidden',
  },
  band: { position: 'absolute', left: space.s2, right: space.s2, top: ROW * 2, height: ROW, borderRadius: 9 },
  action: { paddingHorizontal: space.s4, paddingTop: v(space.s3) },
}) as const;
