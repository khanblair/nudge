import { Check, Plus, TriangleAlert } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

import { Card } from '@/components/ui/card';
import { PlatformIcon } from '@/components/ui/platform-icon';
import type { PlatformId } from '@/domain/setup';
import { streakLabel } from '@/domain/streak';
import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

import type { HomePlatform } from './load-home';

function Status({ platform, daysLeft }: { platform: HomePlatform; daysLeft: number }) {
  const { colors, type } = useTheme();
  const styles = useStyles(makeStyles);
  const count = `${platform.logged} of ${platform.target}`;
  const look = {
    behind: {
      color: colors.warning,
      Icon: TriangleAlert,
      text: `${count}, behind, ${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} left`,
    },
    met: { color: colors.success, Icon: Check, text: `${count}, met` },
    'on-pace': { color: colors.textMuted, Icon: null, text: `${count}, on pace` },
  }[platform.status];
  const run = platform.streak ? `, ${streakLabel(platform.streak)}` : '';
  return (
    <View style={styles.status}>
      {look.Icon && <look.Icon size={14} strokeWidth={2} color={look.color} style={styles.statusIcon} />}
      <Text style={[type.footnote, styles.flex, { color: look.color }]}>{`${look.text}${run}`}</Text>
    </View>
  );
}

type Props = {
  title: string;
  platforms: HomePlatform[];
  daysLeft: number;
  onLog: (id: PlatformId) => void;
};

/** A heading and one row per platform with its log button. */
export function PlatformList({ title, platforms, daysLeft, onLog }: Props) {
  const { colors, type } = useTheme();
  const styles = useStyles(makeStyles);
  return (
    <View>
      <Text accessibilityRole="header" style={[type.footnote, styles.title, { color: colors.textMuted }]}>
        {title}
      </Text>
      <Card inset={60}>
        {platforms.map((platform) => {
          const behind = platform.status === 'behind';
          return (
            <View key={platform.id} style={styles.row}>
              <View style={[styles.tile, { backgroundColor: colors.tile }]}>
                <PlatformIcon id={platform.id} color={colors.text} />
              </View>
              <View style={styles.flex}>
                <Text style={[type.headline, { color: colors.text }]}>{platform.name}</Text>
                <Status platform={platform} daysLeft={daysLeft} />
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Log a post on ${platform.name}`}
                onPress={() => onLog(platform.id)}
                hitSlop={4}
                style={({ pressed }) => [
                  styles.log,
                  { backgroundColor: behind ? colors.accent : colors.accentSoft, opacity: pressed ? 0.7 : 1 },
                ]}>
                <Plus size={22} strokeWidth={behind ? 2 : 1.75} color={behind ? colors.onAccent : colors.accent} />
              </Pressable>
            </View>
          );
        })}
      </Card>
    </View>
  );
}

const makeStyles = ({ v, sz, radius, space, touch, buttonHeight }: Theme) => ({
  title: { paddingTop: v(14), paddingHorizontal: space.s8, paddingBottom: v(6) },
  row: { minHeight: Math.max(touch, v(64)), flexDirection: 'row', alignItems: 'center', gap: space.s3, paddingVertical: v(6), paddingLeft: 14, paddingRight: 10 },
  tile: { width: sz(32), height: sz(32), borderRadius: radius.tile, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1 },
  status: { flexDirection: 'row', alignItems: 'flex-start', gap: 5 },
  statusIcon: { marginTop: v(2) },
  log: { width: buttonHeight, height: buttonHeight, borderRadius: radius.log, alignItems: 'center', justifyContent: 'center' },
}) as const;
