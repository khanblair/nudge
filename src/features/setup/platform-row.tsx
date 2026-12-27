import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

import { PlatformIcon } from '@/components/ui/platform-icon';
import type { PlatformId } from '@/domain/setup';
import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

/** Where the hairline starts: past the icon tile. */
export const PLATFORM_INSET = 60;

type Props = { id: PlatformId; name: string; children: ReactNode };

export function SetupPlatformRow({ id, name, children }: Props) {
  const { colors, type } = useTheme();
  const styles = useStyles(makeStyles);
  return (
    <View style={styles.row}>
      <View style={[styles.tile, { backgroundColor: colors.tile }]}>
        <PlatformIcon id={id} color={colors.text} />
      </View>
      <Text style={[type.body, styles.name, { color: colors.text }]}>{name}</Text>
      {children}
    </View>
  );
}

const makeStyles = ({ v, space, radius, sz, touch }: Theme) => ({
  row: {
    minHeight: Math.max(touch, v(60)),
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s3,
    paddingVertical: v(space.s1),
    paddingLeft: space.s4,
    paddingRight: space.s3,
  },
  tile: { width: sz(32), height: sz(32), borderRadius: radius.tile, alignItems: 'center', justifyContent: 'center' },
  name: { flex: 1 },
}) as const;
