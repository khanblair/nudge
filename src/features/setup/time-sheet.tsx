import { useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Sheet } from '@/components/ui/sheet';
import { ROW, WheelPicker } from '@/components/ui/wheel-picker';
import { formatTime, MINUTE_STEP, parseTime } from '@/domain/setup';
import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

const two = (n: number) => String(n).padStart(2, '0');
const HOURS = Array.from({ length: 24 }, (_, i) => two(i));
const MINUTES = Array.from({ length: 60 / MINUTE_STEP }, (_, i) => two(i * MINUTE_STEP));

type Props = {
  title: string;
  value: string;
  onCancel: () => void;
  onSet: (value: string) => void;
};

/** Frame 1.7. */
export function TimeSheet({ title, value, onCancel, onSet }: Props) {
  const { colors } = useTheme();
  const styles = useStyles(makeStyles);
  const start = parseTime(value);
  const [hour, setHour] = useState(start.hour);
  const [minute, setMinute] = useState(Math.round(start.minute / MINUTE_STEP));
  const chosen = formatTime(hour, minute * MINUTE_STEP);
  return (
    <Sheet title={title} onCancel={onCancel}>
      <View style={[styles.box, { backgroundColor: colors.surface, borderColor: colors.line }]}>
        <View style={[styles.band, { backgroundColor: colors.tile }]} />
        <WheelPicker label="Hour" items={HOURS} index={hour} onChange={setHour} />
        <WheelPicker label="Minute" items={MINUTES} index={minute} onChange={setMinute} />
      </View>
      <View style={styles.action}>
        <Button label={`Set ${chosen}`} onPress={() => onSet(chosen)} />
      </View>
    </Sheet>
  );
}

const makeStyles = ({ v, space, radius }: Theme) => ({
  box: {
    marginHorizontal: space.s4,
    marginBottom: v(space.s3),
    borderWidth: 1,
    borderRadius: radius.card,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: space.s2,
    overflow: 'hidden',
  },
  band: { position: 'absolute', left: space.s2, right: space.s2, top: ROW * 2, height: ROW, borderRadius: 9 },
  action: { paddingHorizontal: space.s4 },
}) as const;
