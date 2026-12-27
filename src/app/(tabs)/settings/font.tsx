import { useEffect, useState } from 'react';
import { Text } from 'react-native';

import { Card } from '@/components/ui/card';
import { APP_FONTS } from '@/domain/appearance';
import { Preview } from '@/features/settings/preview';
import { Row } from '@/features/settings/rows';
import { SettingsScreen } from '@/features/settings/screen';
import { setAppearance, useAppearance } from '@/theme/appearance-store';
import { fontSet, loadAllFonts } from '@/theme/fonts';
import { useTheme } from '@/theme/use-theme';

export default function AppFont() {
  const { colors, type } = useTheme();
  const { appFont } = useAppearance();
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    loadAllFonts()
      .then(() => setLoaded(true))
      .catch((error) => console.warn('Fonts not loaded', error));
  }, []);
  return (
    <SettingsScreen title="App font" back="Back">
      <Preview />
      <Card>
        {APP_FONTS.map((font) => (
          <Row
            key={font.key}
            title={font.label}
            titleStyle={loaded ? fontSet(font.key).regular : undefined}
            checked={font.key === appFont}
            onPress={() => setAppearance({ appFont: font.key }).catch((e) => console.warn('Font not saved', e))}
            trailing={<Text style={[type.footnote, { color: colors.textMuted }]}>{font.hint}</Text>}
          />
        ))}
      </Card>
    </SettingsScreen>
  );
}
