import { Check, X } from 'lucide-react-native';
import { Text, View } from 'react-native';

import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

/** What each day mark means. */
export function Legend() {
  const { colors, type } = useTheme();
  const styles = useStyles(makeStyles);
  const text = [type.footnote, { color: colors.textMuted }];
  return (
    <View style={styles.legend}>
      <View style={styles.item}>
        <View style={[styles.dot, { backgroundColor: colors.success }]}>
          <Check size={10} strokeWidth={3.5} color={colors.onAccent} />
        </View>
        <Text style={text}>Posted</Text>
      </View>
      <View style={styles.item}>
        <View style={[styles.dot, { backgroundColor: colors.danger }]}>
          <X size={10} strokeWidth={3.5} color={colors.onAccent} />
        </View>
        <Text style={text}>Missed</Text>
      </View>
      <View style={styles.item}>
        <View style={[styles.dot, { borderWidth: 1, borderColor: colors.control }]} />
        <Text style={text}>Upcoming</Text>
      </View>
      <View style={styles.item}>
        <Text style={[type.caption, { color: colors.textMuted }]}>1</Text>
        <Text style={text}>Before install</Text>
      </View>
    </View>
  );
}

const makeStyles = ({ v, radius, space }: Theme) => ({
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: space.s3,
    rowGap: v(space.s1),
    paddingTop: v(space.s2),
    paddingHorizontal: space.s8,
  },
  item: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  dot: { width: 14, height: 14, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
}) as const;
