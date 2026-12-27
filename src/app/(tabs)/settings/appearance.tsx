import { router } from 'expo-router';
import { Check } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { ActionSheet } from '@/components/ui/action-sheet';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Segmented } from '@/components/ui/segmented';
import { Switch } from '@/components/ui/switch';
import {
  APP_FONTS,
  BUTTON_SIZES,
  CORNER_STYLES,
  DENSITIES,
  HOME_ORDERS,
  labelOf,
  MODES,
  TEXT_SIZES,
  TITLE_FONTS,
  type Appearance,
  type Option,
} from '@/domain/appearance';
import { Preview } from '@/features/settings/preview';
import { Row } from '@/features/settings/rows';
import { SettingsScreen } from '@/features/settings/screen';
import { resetAppearance, setAppearance, useAppearance } from '@/theme/appearance-store';
import { PALETTES } from '@/theme/palettes';
import { useStyles, type Theme } from '@/theme/use-theme';

type Field = 'titleFont' | 'textSize' | 'density' | 'buttonSize' | 'corners' | 'homeOrder';

const FIELDS: { field: Field; title: string; options: Option<string>[] }[] = [
  { field: 'titleFont', title: 'Title font', options: TITLE_FONTS },
  { field: 'textSize', title: 'Text size', options: TEXT_SIZES },
  { field: 'density', title: 'Spacing', options: DENSITIES },
  { field: 'buttonSize', title: 'Button size', options: BUTTON_SIZES },
  { field: 'corners', title: 'Corners', options: CORNER_STYLES },
];

const HOME_FIELD = { field: 'homeOrder' as const, title: 'Home shows first', options: HOME_ORDERS as Option<string>[] };

const apply = (patch: Partial<Appearance>) =>
  setAppearance(patch).catch((error) => console.warn('Appearance not saved', error));

export default function AppearanceSettings() {
  const styles = useStyles(makeStyles);
  const appearance = useAppearance();
  const [open, setOpen] = useState<Field | null>(null);
  const sheet = [...FIELDS, HOME_FIELD].find((f) => f.field === open);
  const row = ({ field, title, options }: (typeof FIELDS)[number] | typeof HOME_FIELD) => (
    <Row key={field} title={title} value={labelOf(options, appearance[field])} onPress={() => setOpen(field)} />
  );
  return (
    <SettingsScreen title="Appearance">
      <Preview />
      <View style={styles.modes}>
        <Segmented options={MODES} value={appearance.mode} onChange={(mode) => apply({ mode })} />
      </View>
      <Card>
        <Row
          title="Palette"
          value={PALETTES.find((p) => p.id === appearance.palette)?.name ?? ''}
          onPress={() => router.push('/settings/palette')}
        />
        <Row
          title="App font"
          value={labelOf(APP_FONTS, appearance.appFont)}
          onPress={() => router.push('/settings/font')}
        />
        {FIELDS.map(row)}
        <Row
          title="High contrast"
          trailing={
            <Switch
              value={appearance.highContrast}
              onChange={(highContrast) => apply({ highContrast })}
              label="High contrast"
            />
          }
        />
        {row(HOME_FIELD)}
      </Card>
      <View style={styles.reset}>
        <Button variant="plain" label="Reset to defaults" onPress={() => resetAppearance()} />
      </View>
      {sheet && (
        <ActionSheet
          title={sheet.title}
          actions={sheet.options.map((o) => ({
            key: o.key,
            label: o.label,
            icon:
              appearance[sheet.field] === o.key
                ? (color) => <Check size={18} strokeWidth={2} color={color} />
                : undefined,
          }))}
          onCancel={() => setOpen(null)}
          onPick={(key) => {
            apply({ [sheet.field]: key });
            setOpen(null);
          }}
        />
      )}
    </SettingsScreen>
  );
}

const makeStyles = ({ v, space }: Theme) => ({
  modes: { paddingHorizontal: space.s4, paddingBottom: v(10) },
  reset: { alignItems: 'center', paddingTop: v(8) },
}) as const;
