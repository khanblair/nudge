import { format, parseISO } from 'date-fns';
import { Check, X } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

import type { WeekDay } from './load-home';

const SPOKEN = { posted: 'posted', missed: 'missed', open: 'no post' };

/** Seven day marks. A past day opens a past post for that day. */
export function WeekStrip({ days, onPickPast }: { days: WeekDay[]; onPickPast: (day: WeekDay) => void }) {
  const { colors, font, type } = useTheme();
  const styles = useStyles(makeStyles);
  const todayIndex = days.findIndex((d) => d.today);
  return (
    <View style={styles.week}>
      {days.map((day, i) => {
        const fill = { posted: colors.success, missed: colors.danger, open: undefined }[day.state];
        const past = i < todayIndex;
        const ink = { color: day.today ? colors.text : colors.textMuted };
        return (
          <Pressable
            key={day.date}
            disabled={!past}
            accessibilityLabel={`${format(parseISO(day.date), 'EEEE d')}, ${SPOKEN[day.state]}${past ? ', add a past post' : ''}`}
            onPress={() => onPickPast(day)}
            // Half the gap on each side: seven days cannot each be 48 wide at 360 dp.
            hitSlop={{ left: 4, right: 4, top: 4, bottom: 4 }}
            style={styles.day}>
            <Text maxFontSizeMultiplier={1.3} style={[type.caption, ink, day.today && { ...font.bold }]}>
              {day.letter}
            </Text>
            <View
              style={[
                styles.mark,
                { backgroundColor: fill, borderColor: colors.control, borderWidth: fill ? 0 : 1 },
                day.today && { borderColor: colors.accent, borderWidth: 2 },
              ]}>
              {day.state === 'posted' && <Check size={18} strokeWidth={2.5} color={colors.surface} />}
              {day.state === 'missed' && <X size={18} strokeWidth={2.5} color={colors.surface} />}
              {day.state === 'open' && (
                <Text maxFontSizeMultiplier={1.3} style={[type.footnote, ink]}>
                  {day.number}
                </Text>
              )}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const makeStyles = ({ v, sz, radius }: Theme) => ({
  week: { flexDirection: 'row', flexWrap: 'wrap', rowGap: v(8) },
  day: { width: '14.28%', alignItems: 'center' },
  mark: {
    width: sz(34),
    height: sz(34),
    marginTop: v(2),
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
}) as const;
