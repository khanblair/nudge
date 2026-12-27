import { parseISO, set } from 'date-fns';
import { BellOff, Bookmark, BookmarkCheck, RefreshCw } from 'lucide-react-native';
import { Linking, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Notice } from '@/components/ui/notice';
import { showAnother, toggleSaved } from '@/data/ideas-repo';
import { IconButton, IdeaCard } from '@/features/ideas/idea-card';
import { usablePack, useIdea, type Usable } from '@/features/ideas/use-idea';
import { LogOverlay, SaveFailedNotice } from '@/features/logging/log-overlay';
import { useLogging } from '@/features/logging/use-logging';
import type { HomeData, WeekDay } from '@/features/progress/load-home';
import { PlatformList } from '@/features/progress/platform-list';
import { SummaryCard } from '@/features/progress/summary-card';
import { useHome } from '@/features/progress/use-home';
import { ReminderResponses } from '@/features/reminders/reminder-responses';
import { TAB_BAR_HEIGHT } from '@/theme/tokens';
import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

type Logging = ReturnType<typeof useLogging>;

function Banners({ logging, notificationsOff }: { logging: Logging; notificationsOff: boolean }) {
  return (
    <>
      <SaveFailedNotice logging={logging} />
      {notificationsOff && (
        <Notice
          icon={BellOff}
          tone="warning"
          text="Notifications are off. Nudge cannot remind you."
          action="Open settings"
          onAction={() => Linking.openSettings()}
        />
      )}
    </>
  );
}

/** The idea card and the platform rows, in the order the settings ask for. */
type BodyProps = { data: HomeData; logging: Logging; onUse: (idea: Usable) => void };

function Body({ data, logging, onUse }: BodyProps) {
  const { colors, type } = useTheme();
  const styles = useStyles(makeStyles);
  const behind = data.platforms.filter((p) => p.status === 'behind');
  const split = data.behindFirst && behind.length > 0;
  const rest = split ? data.platforms.filter((p) => p.status !== 'behind') : data.platforms;
  const list = { daysLeft: data.daysLeftWeek, onLog: logging.log };
  const idea = data.idea;
  return (
    <>
      {data.done && (
        <Text style={[type.footnote, styles.done, { color: colors.textMuted }]}>
          Every target is met. Save an idea for next week.
        </Text>
      )}
      {split && <PlatformList title="Behind pace" platforms={behind} {...list} />}
      {idea && (
        <IdeaCard idea={{ ...idea, platformId: idea.platform }} onUse={() => onUse(usablePack(idea))}>
          <IconButton
            label={data.ideaSaved ? 'Remove saved idea' : 'Save idea'}
            icon={data.ideaSaved ? BookmarkCheck : Bookmark}
            on={data.ideaSaved}
            onPress={() => toggleSaved(idea)}
          />
          <IconButton label="Show another idea" icon={RefreshCw} onPress={showAnother} />
        </IdeaCard>
      )}
      {rest.length > 0 && (
        <PlatformList
          title={!split && behind.length > 0 ? 'Platforms, behind first' : 'Platforms'}
          platforms={rest}
          {...list}
        />
      )}
    </>
  );
}

export default function Home() {
  const { colors, type } = useTheme();
  const styles = useStyles(makeStyles);
  const insets = useSafeAreaInsets();
  const { data, notificationsOff } = useHome();
  const logging = useLogging();
  const ideas = useIdea(logging.setToast);
  const tabHeight = TAB_BAR_HEIGHT + insets.bottom;
  const addPast = (day: WeekDay) => {
    const date = parseISO(day.date);
    const now = new Date();
    const platformId = data.platforms[0]?.id;
    if (!platformId) return;
    logging.setSheet({
      mode: 'add',
      platformId,
      date: set(now, { year: date.getFullYear(), month: date.getMonth(), date: date.getDate() }),
    });
  };
  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={{ paddingBottom: tabHeight + 24 }}>
        <View style={styles.header}>
          <Text style={[type.footnote, { color: colors.textMuted }]}>{data.dateLabel}</Text>
          <Text accessibilityRole="header" style={[type.largeTitle, { color: colors.text }]}>
            Home
          </Text>
        </View>
        <Banners logging={logging} notificationsOff={notificationsOff} />
        <SummaryCard data={data} onPickPast={addPast} />
        <Body data={data} logging={logging} onUse={ideas.use} />
      </ScrollView>
      <LogOverlay logging={logging} />
      <ReminderResponses logging={logging} />
      {ideas.sheets}
    </View>
  );
}

const makeStyles = ({ v, space }: Theme) => ({
  screen: { flex: 1 },
  header: { paddingTop: v(space.s1), paddingHorizontal: space.s4, paddingBottom: v(10) },
  done: { paddingTop: v(10), paddingHorizontal: space.s8 },
}) as const;
