import { BellOff } from 'lucide-react-native';
import { Linking, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

/** Frame 1.9. */
export function PermissionDenied({ onContinue }: { onContinue: () => void }) {
  const { colors, space, type } = useTheme();
  const styles = useStyles(makeStyles);
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <View style={styles.body}>
        <View style={[styles.tile, { backgroundColor: colors.surface, borderColor: colors.line }]}>
          <BellOff size={30} strokeWidth={1.75} color={colors.warning} />
        </View>
        <Text accessibilityRole="header" style={[type.heading, styles.center, { color: colors.text }]}>
          Notifications are off
        </Text>
        <Text style={[type.body, styles.center, { color: colors.textMuted }]}>
          Nudge cannot remind you. Turn on notifications in phone settings.
        </Text>
      </View>
      <View style={[styles.footer, { paddingBottom: Math.max(28, insets.bottom + space.s2) }]}>
        <Button label="Open settings" onPress={() => Linking.openSettings()} />
        <Button label="Continue without reminders" variant="plain" onPress={onContinue} />
      </View>
    </View>
  );
}

const makeStyles = ({ v, space }: Theme) => ({
  screen: { flex: 1 },
  body: { flex: 1, paddingTop: v(96), paddingHorizontal: space.s8, alignItems: 'center', gap: 14 },
  tile: { width: 72, height: 72, borderRadius: 22, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  center: { textAlign: 'center' },
  footer: { paddingHorizontal: space.s4, gap: space.s2 },
}) as const;
