import {
  Briefcase,
  Image,
  MessageSquareText,
  Music2,
  SquarePlay,
  Users,
  type LucideIcon,
} from 'lucide-react-native';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { PlatformId } from '@/domain/setup';
import { radius, space, type } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const ICONS: Record<PlatformId, LucideIcon> = {
  linkedin: Briefcase,
  youtube: SquarePlay,
  x: MessageSquareText,
  instagram: Image,
  tiktok: Music2,
  facebook: Users,
};

/** Where the hairline starts: past the icon tile. */
export const PLATFORM_INSET = 60;

type Props = { id: PlatformId; name: string; children: ReactNode };

export function SetupPlatformRow({ id, name, children }: Props) {
  const { colors } = useTheme();
  const Icon = ICONS[id];
  return (
    <View style={styles.row}>
      <View style={[styles.tile, { backgroundColor: colors.tile }]}>
        <Icon size={18} strokeWidth={1.75} color={colors.text} />
      </View>
      <Text style={[type.body, styles.name, { color: colors.text }]}>{name}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s3,
    paddingVertical: space.s1,
    paddingLeft: space.s4,
    paddingRight: space.s3,
  },
  tile: { width: 32, height: 32, borderRadius: radius.tile, alignItems: 'center', justifyContent: 'center' },
  name: { flex: 1 },
});
