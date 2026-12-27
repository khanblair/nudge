import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

/** A tab that has its title but no content yet. */
export function EmptyScreen({ title, text }: { title: string; text: string }) {
  const { colors, type } = useTheme();
  const styles = useStyles(makeStyles);
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.screen, { paddingTop: insets.top + 4 }]}>
      <Text accessibilityRole="header" style={[type.largeTitle, { color: colors.text }]}>
        {title}
      </Text>
      <Text style={[type.body, { color: colors.textMuted }]}>{text}</Text>
    </View>
  );
}

const makeStyles = ({ space }: Theme) => ({
  screen: { flex: 1, paddingHorizontal: space.s4, gap: space.s2 },
}) as const;
