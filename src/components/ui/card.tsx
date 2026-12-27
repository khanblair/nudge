import { Children, Fragment, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { radius, space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

/** Grouped inset list: rows split by hairlines inset from the left. */
export function Card({ children, inset = space.s4 }: { children: ReactNode; inset?: number }) {
  const { colors } = useTheme();
  const rows = Children.toArray(children);
  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.line }]}>
      {rows.map((row, index) => (
        <Fragment key={index}>
          {index > 0 && (
            <View style={{ height: 1, marginLeft: inset, backgroundColor: colors.line }} />
          )}
          {row}
        </Fragment>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: space.s4,
    borderWidth: 1,
    borderRadius: radius.card,
    overflow: 'hidden',
  },
});
