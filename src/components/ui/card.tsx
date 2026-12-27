import { Children, Fragment, type ReactNode } from 'react';
import { View } from 'react-native';

import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

/** Grouped inset list: rows split by hairlines inset from the left. */
export function Card({ children, inset }: { children: ReactNode; inset?: number }) {
  const { colors, space } = useTheme();
  const styles = useStyles(makeStyles);
  const rows = Children.toArray(children);
  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.line }]}>
      {rows.map((row, index) => (
        <Fragment key={index}>
          {index > 0 && (
            <View style={{ height: 1, marginLeft: inset ?? space.s4, backgroundColor: colors.line }} />
          )}
          {row}
        </Fragment>
      ))}
    </View>
  );
}

const makeStyles = ({ radius, space }: Theme) => ({
  card: {
    marginHorizontal: space.s4,
    borderWidth: 1,
    borderRadius: radius.card,
    overflow: 'hidden',
  },
}) as const;
