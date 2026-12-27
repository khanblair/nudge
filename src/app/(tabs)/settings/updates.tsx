import { useState } from 'react';
import { Linking, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { useQuery } from '@/data/changes';
import { getUpdateCheck, setUpdateCheck } from '@/data/updates-repo';
import { Note, Row } from '@/features/settings/rows';
import { attempt } from '@/features/settings/save';
import { SettingsScreen } from '@/features/settings/screen';
import { availableUpdate, checkNow, VERSION } from '@/features/settings/update-check';
import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

type State = 'idle' | 'checking' | 'current' | 'failed';

function load() {
  return { daily: getUpdateCheck(), found: availableUpdate() };
}

export default function Updates() {
  const { colors, type } = useTheme();
  const styles = useStyles(makeStyles);
  const data = useQuery(load);
  const [state, setState] = useState<State>('idle');
  const check = async () => {
    setState('checking');
    const result = await checkNow().catch(() => ({ status: 'failed' as const }));
    setState(result.status === 'failed' ? 'failed' : result.status === 'current' ? 'current' : 'idle');
  };
  const message = data.found
    ? `Version ${data.found.version} is out. You have ${VERSION}.`
    : state === 'current'
      ? `${VERSION} is the latest version. You have ${VERSION}.`
      : state === 'failed'
        ? 'Could not check. Try again when you are online.'
        : null;
  return (
    <SettingsScreen title="Updates">
      <Card>
        <Row
          title={`Version ${VERSION}`}
          value={data.found ? `${data.found.version} is out` : state === 'current' ? 'Up to date' : ''}
        />
      </Card>
      {message && (
        <Text accessibilityLiveRegion="polite" style={[type.subheadline, styles.message, { color: colors.text }]}>
          {message}
        </Text>
      )}
      <View style={styles.action}>
        {data.found ? (
          <Button label="Open release page" onPress={() => Linking.openURL(data.found!.url)} />
        ) : (
          <Button
            variant="soft"
            label={state === 'checking' ? 'Checking' : 'Check now'}
            disabled={state === 'checking'}
            onPress={check}
          />
        )}
      </View>
      <Card>
        <Row
          title="Check once a day"
          trailing={
            <Switch value={data.daily} onChange={(on) => attempt(() => setUpdateCheck(on))} label="Check once a day" />
          }
        />
      </Card>
      <Note>Nudge never downloads or installs by itself.</Note>
    </SettingsScreen>
  );
}

const makeStyles = ({ v, space }: Theme) => ({
  message: { paddingHorizontal: space.s8, paddingTop: v(12) },
  action: { paddingHorizontal: space.s4, paddingVertical: v(12) },
}) as const;
