import type { LucideIcon } from 'lucide-react-native';
import { Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

type Props = {
  icon: LucideIcon;
  tone: 'warning' | 'danger';
  text: string;
  action: string;
  actionIcon?: LucideIcon;
  onAction: () => void;
};

/** A problem and its fix in one card, frames 2.6, 2.8 and 3.3. */
export function Notice({ icon: Icon, tone, text, action, actionIcon: ActionIcon, onAction }: Props) {
  const { colors, type } = useTheme();
  const styles = useStyles(makeStyles);
  const border = tone === 'danger' ? colors.danger : colors.control;
  return (
    <View
      accessibilityRole="alert"
      style={[styles.card, { backgroundColor: colors.surface, borderColor: border }]}>
      <View style={styles.row}>
        <Icon size={18} strokeWidth={1.75} color={colors[tone]} />
        <Text style={[type.subheadline, styles.text, { color: colors.text }]}>{text}</Text>
      </View>
      <View style={styles.action}>
        <Button
          variant="plain"
          label={action}
          onPress={onAction}
          icon={ActionIcon ? (color) => <ActionIcon size={18} strokeWidth={1.75} color={color} /> : undefined}
        />
      </View>
    </View>
  );
}

const makeStyles = ({ v, radius, space }: Theme) => ({
  card: {
    marginHorizontal: space.s4,
    marginBottom: v(10),
    borderWidth: 1,
    borderRadius: radius.card,
    paddingTop: v(space.s3),
    paddingLeft: 14,
    paddingRight: space.s2,
    paddingBottom: v(space.s1),
  },
  row: { flexDirection: 'row', gap: 10, paddingRight: 6 },
  text: { flex: 1 },
  action: { alignSelf: 'flex-end' },
}) as const;
