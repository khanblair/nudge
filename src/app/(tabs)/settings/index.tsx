import { router } from 'expo-router';
import { Archive, CalendarDays, Clock, KeyRound, ListChecks, Palette, RefreshCw, Tag } from 'lucide-react-native';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Card } from '@/components/ui/card';
import { getProvider, hasKey } from '@/data/ai-repo';
import type { BackupState } from '@/data/backup-repo';
import { useQuery } from '@/data/changes';
import { getStyles } from '@/data/preferences-repo';
import { getNiches, getPlatforms } from '@/data/progress-repo';
import { getReminderTimes } from '@/data/reminders-repo';
import { getCalendarOn, listSlots } from '@/data/slots-repo';
import { getWeekRules } from '@/data/week-repo';
import { PROVIDERS } from '@/domain/ai';
import { labelOf, MODES } from '@/domain/appearance';
import { backupWhen, folderLabel } from '@/domain/backup';
import { listed } from '@/domain/preferences';
import { weeklyTotal } from '@/domain/setup';
import { chosenStart, dayName, lastDay } from '@/domain/week';
import { useBackupState } from '@/features/settings/backup-actions';
import { Row, SectionLabel } from '@/features/settings/rows';
import { availableUpdate, VERSION } from '@/features/settings/update-check';
import { useAppearance } from '@/theme/appearance-store';
import { PALETTES } from '@/theme/palettes';
import { TAB_BAR_HEIGHT } from '@/theme/tokens';
import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

function loadSummaries() {
  const platforms = getPlatforms();
  const niches = getNiches();
  const times = getReminderTimes();
  const styles = listed(getStyles());
  const count = `${niches.length} ${niches.length === 1 ? 'niche' : 'niches'}`;
  const update = availableUpdate();
  return {
    platforms: `${platforms.filter((p) => p.enabled).length} on, ${weeklyTotal(platforms)} posts a week`,
    niches: styles ? `${count}, ${styles}` : count,
    times: `${times.daily}, ${times.followUp}, ${dayName(lastDay(chosenStart(getWeekRules())))} ${times.summary}`,
    ai: `${PROVIDERS[getProvider()].name}, ${hasKey() ? 'key saved' : 'no key'}`,
    updates: update ? `${update.version} is out` : `Version ${VERSION}`,
    calendar: getCalendarOn() ? `On, ${listSlots().length} posting ${listSlots().length === 1 ? 'slot' : 'slots'}` : 'Off',
  };
}

function backupSummary({ auto, folder, last, failed }: BackupState): string {
  if (failed) return 'Last backup failed';
  if (auto && folder) return `Automatic, ${folderLabel(folder)}`;
  return last ? `Last backup ${backupWhen(last, new Date())}` : 'Off';
}

export default function Settings() {
  const { colors, type } = useTheme();
  const styles = useStyles(makeStyles);
  const insets = useSafeAreaInsets();
  const summaries = useQuery(loadSummaries);
  const appearance = useAppearance();
  const backup = useBackupState();
  const palette = PALETTES.find((p) => p.id === appearance.palette)?.name ?? '';
  const mode = appearance.mode === 'phone' ? 'follows the phone' : labelOf(MODES, appearance.mode).toLowerCase();
  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={{ paddingBottom: TAB_BAR_HEIGHT + insets.bottom + 24 }}>
        <Text accessibilityRole="header" style={[type.largeTitle, styles.title, { color: colors.text }]}>
          Settings
        </Text>
        <SectionLabel>Posting</SectionLabel>
        <Card inset={60}>
          <Row
            icon={ListChecks}
            title="Platforms and targets"
            subtitle={summaries.platforms}
            onPress={() => router.push('/settings/platforms')}
          />
          <Row
            icon={Tag}
            title="Niches and style"
            subtitle={summaries.niches}
            onPress={() => router.push('/settings/niches')}
          />
          <Row
            icon={Clock}
            title="Times and streak"
            subtitle={summaries.times}
            onPress={() => router.push('/settings/times')}
          />
        </Card>
        <SectionLabel>App</SectionLabel>
        <Card inset={60}>
          <Row
            icon={Palette}
            title="Appearance"
            subtitle={`${palette}, ${mode}`}
            onPress={() => router.push('/settings/appearance')}
          />
          <Row icon={KeyRound} title="AI provider" subtitle={summaries.ai} onPress={() => router.push('/settings/ai')} />
          <Row
            icon={Archive}
            title="Backup"
            subtitle={backupSummary(backup)}
            onPress={() => router.push('/settings/backup')}
          />
          <Row
            icon={CalendarDays}
            title="Calendar"
            subtitle={summaries.calendar}
            onPress={() => router.push('/settings/calendar')}
          />
        </Card>
        <SectionLabel>About</SectionLabel>
        <Card inset={60}>
          <Row
            icon={RefreshCw}
            title="Updates"
            subtitle={summaries.updates}
            onPress={() => router.push('/settings/updates')}
          />
        </Card>
      </ScrollView>
    </View>
  );
}

const makeStyles = ({ v, space }: Theme) => ({
  screen: { flex: 1 },
  title: { paddingTop: v(4), paddingHorizontal: space.s4, paddingBottom: v(10) },
}) as const;
