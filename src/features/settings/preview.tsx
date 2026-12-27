import { Plus, TriangleAlert } from 'lucide-react-native';
import { Text, View } from 'react-native';

import { PlatformIcon } from '@/components/ui/platform-icon';
import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

/** A platform row drawn with the current choices, so a change shows at once. */
export function Preview() {
  const { colors, type } = useTheme();
  const styles = useStyles(makeStyles);
  return (
    <View
      accessible
      accessibilityLabel="Preview"
      style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.line }]}>
      <Text style={[type.caption, { color: colors.textMuted }]}>Preview</Text>
      <View style={styles.row}>
        <View style={[styles.tile, { backgroundColor: colors.tile }]}>
          <PlatformIcon id="linkedin" color={colors.text} />
        </View>
        <View style={styles.text}>
          <Text style={[type.headline, { color: colors.text }]}>LinkedIn</Text>
          <View style={styles.status}>
            <TriangleAlert size={14} strokeWidth={2} color={colors.warning} />
            <Text style={[type.footnote, styles.text, { color: colors.warning }]}>0 of 2, behind, 4 days left</Text>
          </View>
        </View>
        <View style={[styles.log, { backgroundColor: colors.accent }]}>
          <Plus size={22} strokeWidth={2} color={colors.onAccent} />
        </View>
      </View>
    </View>
  );
}

const makeStyles = ({ v, sz, radius, space, buttonHeight }: Theme) => ({
  card: {
    marginHorizontal: space.s4,
    marginBottom: v(10),
    borderWidth: 1,
    borderRadius: radius.card,
    paddingVertical: v(8),
    paddingHorizontal: space.s3,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.s3, paddingTop: v(4) },
  tile: { width: sz(32), height: sz(32), borderRadius: radius.tile, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1 },
  status: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  log: { width: buttonHeight, height: buttonHeight, borderRadius: radius.log, alignItems: 'center', justifyContent: 'center' },
}) as const;
