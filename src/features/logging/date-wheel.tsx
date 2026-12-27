import { addDays, differenceInCalendarDays, format, set } from 'date-fns';
import { Text, View } from 'react-native';

import { ROW, WheelPicker } from '@/components/ui/wheel-picker';
import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

const DAYS_BACK = 90;

/** Past days only, today last. The chosen day keeps the time of `value`. Frame 3.2. */
export function DateWheel({ value, onChange }: { value: Date; onChange: (date: Date) => void }) {
  const { colors, type } = useTheme();
  const styles = useStyles(makeStyles);
  const today = new Date();
  const age = differenceInCalendarDays(today, value);
  // An older post stretches the list, so its own day is the one highlighted.
  const days = Math.max(DAYS_BACK, age + 1);
  const first = addDays(today, 1 - days);
  const items = Array.from({ length: days }, (_, i) => (i === days - 1 ? 'Today' : format(addDays(first, i), 'EEE d MMM')));
  const index = Math.max(0, days - 1 - age);
  const pick = (i: number) => {
    const day = addDays(first, i);
    onChange(set(value, { year: day.getFullYear(), month: day.getMonth(), date: day.getDate() }));
  };
  return (
    <View>
      <View style={[styles.box, { backgroundColor: colors.surface, borderColor: colors.line }]}>
        <View style={[styles.band, { backgroundColor: colors.tile }]} />
        <WheelPicker label="Date" items={items} index={index} onChange={pick} loop={false} width={220} />
      </View>
      <Text style={[type.footnote, styles.note, { color: colors.textMuted }]}>Dates after today are not listed.</Text>
    </View>
  );
}

const makeStyles = ({ v, radius, space }: Theme) => ({
  box: {
    marginHorizontal: space.s4,
    borderWidth: 1,
    borderRadius: radius.card,
    alignItems: 'center',
    overflow: 'hidden',
  },
  band: { position: 'absolute', left: space.s2, right: space.s2, top: ROW * 2, height: ROW, borderRadius: 9 },
  note: { paddingTop: v(6), paddingHorizontal: space.s8 },
}) as const;
