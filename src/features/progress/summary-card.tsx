import { Flame } from 'lucide-react-native';
import { Text, View } from 'react-native';

import { streakLabel } from '@/domain/streak';
import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

import type { HomeData, WeekDay } from './load-home';
import { WeekStrip } from './week-strip';

function streakText({ streak, streakOf, weekPassed, done }: HomeData): string {
  const weeks = streakOf ? `${streakOf}: ${streakLabel(streak)}` : streakLabel(streak);
  return streak > 0 && done && weekPassed ? `${weeks}, this week passed` : weeks;
}

/** Days left, the week strip, the streak and the post counts. */
export function SummaryCard({ data, onPickPast }: { data: HomeData; onPickPast: (day: WeekDay) => void }) {
  const { colors, font, type } = useTheme();
  const styles = useStyles(makeStyles);
  const muted = [type.footnote, { color: colors.textMuted }];
  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.line }]}>
      <View style={styles.head}>
        <View style={styles.left}>
          <Text style={[type.display, { color: colors.text }]}>{data.done ? 'Week done' : data.daysLeftWeek}</Text>
          {!data.done && (
            <Text style={[type.subheadline, { ...font.semibold, color: colors.text }]}>
              {data.daysLeftWeek === 1 ? 'day left this week' : 'days left this week'}
            </Text>
          )}
        </View>
        <Text style={[muted, styles.month]}>{`${data.daysLeftMonth} in ${data.monthName}`}</Text>
      </View>
      <View style={styles.strip}>
        <WeekStrip days={data.week} onPickPast={onPickPast} />
      </View>
      <View style={[styles.foot, { borderColor: colors.line }]}>
        <View style={styles.streak}>
          <Flame size={16} strokeWidth={1.75} color={colors.accent} />
          <Text style={[type.footnote, { ...font.semibold, color: colors.text }]}>{streakText(data)}</Text>
        </View>
        <Text style={muted}>{`${data.postsThisWeek} this week, ${data.postsThisMonth} this month`}</Text>
      </View>
    </View>
  );
}

const makeStyles = ({ v, radius, space }: Theme) => ({
  card: {
    marginHorizontal: space.s4,
    borderWidth: 1,
    borderRadius: radius.card,
    paddingVertical: v(14),
    paddingHorizontal: space.s4,
  },
  head: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', columnGap: space.s2 },
  left: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: space.s2 },
  month: { paddingBottom: v(6) },
  strip: { marginTop: v(10) },
  foot: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    columnGap: space.s2,
    rowGap: v(space.s1),
    borderTopWidth: 1,
    marginTop: v(space.s3),
    paddingTop: v(10),
  },
  streak: { flexDirection: 'row', alignItems: 'center', gap: 6 },
}) as const;
