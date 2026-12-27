import { View } from 'react-native';

import { Card } from '@/components/ui/card';
import { Preview } from '@/features/settings/preview';
import { Row } from '@/features/settings/rows';
import { SettingsScreen } from '@/features/settings/screen';
import { setAppearance, useAppearance } from '@/theme/appearance-store';
import { PALETTES } from '@/theme/palettes';
import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

export default function Palette() {
  const { colors, isDark } = useTheme();
  const styles = useStyles(makeStyles);
  const { palette } = useAppearance();
  return (
    <SettingsScreen title="Palette" back="Back">
      <Preview />
      <Card>
        {PALETTES.map((p) => {
          const shown = isDark ? p.dark : p.light;
          return (
            <Row
              key={p.id}
              title={p.name}
              checked={p.id === palette}
              onPress={() => setAppearance({ palette: p.id }).catch((e) => console.warn('Palette not saved', e))}
              trailing={
                <View style={styles.swatches}>
                  {[shown.bg, shown.accent, shown.accentSoft].map((color, index) => (
                    <View key={index} style={[styles.swatch, { backgroundColor: color, borderColor: colors.control }]} />
                  ))}
                </View>
              }
            />
          );
        })}
      </Card>
    </SettingsScreen>
  );
}

const makeStyles = ({ radius }: Theme) => ({
  swatches: { flexDirection: 'row', gap: 4 },
  swatch: { width: 20, height: 20, borderRadius: radius.full, borderWidth: 1 },
}) as const;
