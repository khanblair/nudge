import { Check, Flame } from 'lucide-react-native';
import { Text, View } from 'react-native';

import { Segmented } from '@/components/ui/segmented';
import { streakLabel } from '@/domain/streak';
import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

import type { Bar, StatsData } from './load-stats';

export type Range = 'week' | 'month';

const RANGES: { key: Range; label: string }[] = [
  { key: 'week', label: 'Week' },
  { key: 'month', label: 'Month' },
];

function BarRow({ bar }: { bar: Bar }) {
  const { colors, font, type } = useTheme();
  const styles = useStyles(makeStyles);
  return (
    <View accessible accessibilityLabel={`${bar.name}, ${bar.value}${bar.met ? ', met' : ''}`} style={styles.bar}>
      <View style={styles.barHead}>
        <Text style={[type.subheadline, styles.flex, { ...font.semibold, color: colors.text }]}>
          {bar.name}
        </Text>
        {bar.met && <Check size={14} strokeWidth={2} color={colors.success} />}
        <Text style={[type.subheadline, { color: colors.text }]}>{bar.value}</Text>
      </View>
      <View style={[styles.track, { backgroundColor: colors.accentSoft }]}>
        <View style={[styles.fill, { width: `${bar.share * 100}%`, backgroundColor: colors.accent }]} />
      </View>
    </View>
  );
}

/** The total, the streak and a bar per platform for the week or the month. */
export function StatsCounts({ data, range, onRange }: { data: StatsData; range: Range; onRange: (r: Range) => void }) {
  const { colors, font, type } = useTheme();
  const styles = useStyles(makeStyles);
  const view = data[range];
  return (
    <View style={styles.counts}>
      <View style={styles.segments}>
        <Segmented options={RANGES} value={range} onChange={onRange} />
      </View>
      <View style={[styles.summary, { backgroundColor: colors.surface, borderColor: colors.line }]}>
        <View style={styles.flex}>
          <Text style={[type.display, { color: colors.text }]}>{view.total}</Text>
          <Text style={[type.footnote, { color: colors.textMuted }]}>{view.caption}</Text>
        </View>
        <View style={styles.streak}>
          <Flame size={16} strokeWidth={1.75} color={colors.accent} />
          <Text style={[type.subheadline, { ...font.semibold, color: colors.text }]}>
            {data.streakOf ? `${data.streakOf}: ` : ''}
            {streakLabel(data.streak)}
          </Text>
        </View>
      </View>
      <View style={[styles.bars, { backgroundColor: colors.surface, borderColor: colors.line }]}>
        {view.bars.map((bar) => (
          <BarRow key={bar.id} bar={bar} />
        ))}
      </View>
    </View>
  );
}

const makeStyles = ({ v, radius, space }: Theme) => ({
  counts: { gap: 10 },
  segments: { paddingHorizontal: space.s4 },
  summary: {
    marginHorizontal: space.s4,
    borderWidth: 1,
    borderRadius: radius.card,
    paddingVertical: v(space.s3),
    paddingHorizontal: space.s4,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.s2,
  },
  bars: { marginHorizontal: space.s4, borderWidth: 1, borderRadius: radius.card, paddingVertical: v(space.s1) },
  flex: { flexGrow: 1, flexShrink: 1 },
  streak: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  bar: { gap: 6, paddingVertical: v(space.s2), paddingHorizontal: space.s4 },
  barHead: { flexDirection: 'row', alignItems: 'center', gap: space.s1 },
  track: { height: 8, borderRadius: radius.full, overflow: 'hidden' },
  fill: { height: 8, borderRadius: radius.full },
}) as const;
