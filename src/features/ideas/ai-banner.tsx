import { router } from 'expo-router';
import { Sparkles } from 'lucide-react-native';
import { Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { FAILURE_TEXT, type AiFailure } from '@/domain/ai';
import { platformName, type PlatformId } from '@/domain/setup';
import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

import { getIdeas, runningLow, useAiStatus } from './ai-actions';
import type { IdeasData } from './load-ideas';

const IN_SETTINGS: AiFailure[] = ['insecure', 'no-key', 'host-changed', 'key', 'not-found', 'refused', 'unreachable'];

function Card({ text, action, onAction }: { text: string; action?: string; onAction?: () => void }) {
  const { colors, type } = useTheme();
  const styles = useStyles(makeStyles);
  return (
    <View accessibilityRole="alert" style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.line }]}>
      <Text style={[type.subheadline, { color: colors.text }]}>{text}</Text>
      {action && (
        <View style={styles.action}>
          <Button variant="plain" label={action} onPress={() => onAction?.()} />
        </View>
      )}
    </View>
  );
}

const openSettings = () => router.push('/settings/ai');

/** "AI ideas for LinkedIn and X". Proper names keep their capitals. */
function summary(ideas: IdeasData['ai'], platform: PlatformId | null): string {
  const count = `${ideas.length} ${ideas.length === 1 ? 'AI idea' : 'AI ideas'}`;
  const ids = platform ? [platform] : [...new Set(ideas.flatMap((i) => i.platformId ?? []))];
  const names = ids.map(platformName);
  if (names.length === 0) return count;
  const last = names.pop();
  return `${count} for ${names.length ? `${names.join(', ')} and ${last}` : last}`;
}

/** The count, Get ideas, and whatever stands in the way, frames 6.1 and 6.5 to 6.10. */
export function AiBanner({ data, platform }: { data: IdeasData; platform: PlatformId | null }) {
  const { colors, type } = useTheme();
  const styles = useStyles(makeStyles);
  const { busy, failure } = useAiStatus();
  const shown = data.ai.filter((i) => !platform || i.platformId === platform);
  const ask = () => {
    const low = platform ? [platform] : runningLow();
    getIdeas(low.length ? low : data.platforms.slice(0, 1));
  };
  if (!data.hasKey) {
    return (
      <Card
        text="Add an AI key to get new ideas. Pack ideas work without one."
        action="Open settings"
        onAction={openSettings}
      />
    );
  }
  return (
    <>
      {failure && !busy && (
        <Card
          text={failure === 'offline' ? 'No network. New AI ideas need a connection.' : FAILURE_TEXT[failure]}
          action={IN_SETTINGS.includes(failure) ? 'Open settings' : 'Retry'}
          onAction={IN_SETTINGS.includes(failure) ? openSettings : ask}
        />
      )}
      <View style={styles.row}>
        <Text accessibilityLiveRegion="polite" style={[type.footnote, styles.flex, { color: colors.textMuted }]}>
          {busy ? 'Getting ideas' : summary(shown, platform)}
        </Text>
        <Button
          variant="plain"
          label="Get ideas"
          disabled={busy}
          onPress={ask}
          icon={(color) => <Sparkles size={18} strokeWidth={1.75} color={color} />}
        />
      </View>
    </>
  );
}

const makeStyles = ({ v, radius, space }: Theme) => ({
  card: {
    marginTop: v(10),
    marginHorizontal: space.s4,
    borderWidth: 1,
    borderRadius: radius.card,
    paddingHorizontal: space.s4,
    paddingTop: v(12),
    paddingBottom: v(4),
  },
  action: { alignSelf: 'flex-end' },
  row: { flexDirection: 'row', alignItems: 'center', paddingLeft: space.s8, paddingRight: space.s3, paddingTop: v(6) },
  flex: { flex: 1 },
}) as const;
