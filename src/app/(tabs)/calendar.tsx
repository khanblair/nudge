import { addMonths, parseISO, set, startOfMonth } from 'date-fns';
import { useCallback, useMemo, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useDataVersion } from '@/data/changes';
import { countByDay, hasPosts, postsOn } from '@/data/posts-repo';
import { installedOn } from '@/data/progress-repo';
import { getWeekRules } from '@/data/week-repo';
import { calendarLook, monthGrid } from '@/domain/calendar';
import { chosenStart, toLocalDate, type LocalDate } from '@/domain/week';
import { DayPosts } from '@/features/calendar/day-posts';
import { Legend } from '@/features/calendar/legend';
import { MonthCard } from '@/features/calendar/month-card';
import { chooserPlatforms } from '@/features/logging/chooser-platforms';
import { LogOverlay, SaveFailedNotice } from '@/features/logging/log-overlay';
import { useLogging } from '@/features/logging/use-logging';
import { useNow } from '@/features/progress/use-now';
import { TAB_BAR_HEIGHT } from '@/theme/tokens';
import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

function loadMonth(month: Date, selected: LocalDate, now: Date) {
  const dates = monthGrid(month, chosenStart(getWeekRules()));
  const today = toLocalDate(now);
  const installed = installedOn(now);
  const posted = new Set(countByDay(dates[0], dates[dates.length - 1]).map((row) => row.localDate));
  return {
    today,
    cells: dates.map((date) => ({
      date,
      look: calendarLook(date, month, today, installed, posted.has(date)),
      today: date === today,
    })),
    posts: postsOn(selected),
    firstUse: !hasPosts(),
  };
}

export default function Calendar() {
  const { colors, type } = useTheme();
  const styles = useStyles(makeStyles);
  const insets = useSafeAreaInsets();
  const now = useNow();
  const version = useDataVersion();
  const logging = useLogging();
  const [month, setMonth] = useState(() => startOfMonth(now));
  const [selected, setSelected] = useState(() => toLocalDate(now));
  // `version` is not read by loadMonth; it says the database changed.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const data = useMemo(() => loadMonth(month, selected, now), [month, selected, now, version]);

  const turn = useCallback(
    (step: -1 | 1) => {
      const next = addMonths(month, step);
      const today = toLocalDate(new Date());
      setMonth(next);
      setSelected(today.slice(0, 7) === toLocalDate(next).slice(0, 7) ? today : toLocalDate(next));
    },
    [month],
  );
  const select = (date: LocalDate) => {
    setSelected(date);
    setMonth(startOfMonth(parseISO(date)));
  };
  const add = () => {
    const day = parseISO(selected);
    const platformId = chooserPlatforms()[0]?.id;
    if (!platformId) return;
    logging.setSheet({
      mode: 'add',
      platformId,
      date: set(new Date(), { year: day.getFullYear(), month: day.getMonth(), date: day.getDate() }),
    });
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={{ paddingBottom: TAB_BAR_HEIGHT + insets.bottom + 24 }}>
        <Text accessibilityRole="header" style={[type.largeTitle, styles.header, { color: colors.text }]}>
          Calendar
        </Text>
        <SaveFailedNotice logging={logging} />
        <MonthCard month={month} cells={data.cells} selected={selected} onSelect={select} onTurn={turn} />
        <Legend />
        <DayPosts
          date={selected}
          today={data.today}
          posts={data.posts}
          firstUse={data.firstUse}
          onAdd={add}
          onOpen={(post) => logging.setSheet({ mode: 'edit', post })}
          onDelete={logging.remove}
        />
      </ScrollView>
      <LogOverlay logging={logging} />
    </View>
  );
}

const makeStyles = ({ v, space }: Theme) => ({
  screen: { flex: 1 },
  header: { paddingTop: v(space.s1), paddingHorizontal: space.s4, paddingBottom: v(10) },
}) as const;
