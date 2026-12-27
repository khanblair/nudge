import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { NumberStepper } from '@/components/ui/number-stepper';
import { Segmented } from '@/components/ui/segmented';
import { getAiConfig, getProvider, saveAiConfig, setHasKey } from '@/data/ai-repo';
import {
  FAILURE_TEXT,
  hostOf,
  MAX_BATCH,
  MIN_BATCH,
  PROVIDERS,
  type AiConfig,
  type ProviderId,
} from '@/domain/ai';
import { failureOf, testConnection } from '@/features/ideas/ai-actions';
import { Field } from '@/features/logging/field';
import { Row } from '@/features/settings/rows';
import { SettingsScreen } from '@/features/settings/screen';
import { deleteKey, readKey, saveKey, type StoredKey } from '@/services/secrets';
import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

const CHOICES = (Object.keys(PROVIDERS) as ProviderId[]).map((key) => ({ key, label: PROVIDERS[key].name }));

type Result = { ok: boolean; text: string } | null;

/** The form for one provider. A new one is mounted when the provider changes. */
function useAiForm(provider: ProviderId) {
  const [config, setConfig] = useState<AiConfig>(() => getAiConfig(provider));
  const [typed, setTyped] = useState('');
  const [stored, setStored] = useState<StoredKey | null>(null);
  const [result, setResult] = useState<Result>(null);
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    readKey(provider)
      .then(setStored)
      .catch((error) => console.warn('Key not read', error));
  }, [provider]);

  const change = (patch: Partial<AiConfig>) => {
    setConfig((old) => ({ ...old, ...patch }));
    setResult(null);
  };
  const host = hostOf(config.url);
  const moved = !!stored && !!host && stored.host !== host;
  /** The key to use: the one just typed, or the stored one if the address still matches it. */
  const key = typed.trim() || (stored && !moved ? stored.key : '');

  const save = async () => {
    if (!host) return setResult({ ok: false, text: FAILURE_TEXT.insecure });
    try {
      if (typed.trim()) {
        const next = { key: typed.trim(), host };
        await saveKey(provider, next);
        setStored(next);
        setHasKey(provider, true);
        setTyped('');
      }
      saveAiConfig(config);
      setResult({ ok: true, text: 'Saved' });
    } catch (error) {
      console.warn('AI settings not saved', error instanceof Error ? error.name : error);
      setResult({ ok: false, text: 'Not saved. Free some space and try again.' });
    }
  };

  const test = async () => {
    setTesting(true);
    setResult(null);
    try {
      const ms = await testConnection(config, key);
      setResult({ ok: true, text: `Connected in ${(ms / 1000).toFixed(1)} s` });
    } catch (error) {
      setResult({ ok: false, text: FAILURE_TEXT[failureOf(error)] });
    } finally {
      setTesting(false);
    }
  };

  const remove = async () => {
    await deleteKey(provider);
    setStored(null);
    setHasKey(provider, false);
    setResult(null);
  };

  return { config, change, typed, setTyped, stored, moved, host, key, result, testing, save, test, remove };
}

function ProviderForm({ provider }: { provider: ProviderId }) {
  const { colors, type } = useTheme();
  const styles = useStyles(makeStyles);
  const form = useAiForm(provider);
  const [removing, setRemoving] = useState(false);
  const { config, stored, moved, typed } = form;
  const masked = stored && !moved ? `••••••••••••${stored.key.slice(-4)}` : 'Paste your key';
  return (
    <>
      <View style={styles.fields}>
        <Field
          label="Address"
          value={config.url}
          onChangeText={(url) => form.change({ url })}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
        />
        <Field
          label="Model"
          value={config.model}
          onChangeText={(model) => form.change({ model })}
          autoCapitalize="none"
          autoCorrect={false}
        />
        <Field
          label="API key"
          value={typed}
          onChangeText={form.setTyped}
          placeholder={masked}
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
        />
        {moved && (
          <Text accessibilityRole="alert" style={[type.footnote, { color: colors.warning }]}>
            {`The address changed. Enter the key for ${form.host}.`}
          </Text>
        )}
        {form.result && (
          <Text
            accessibilityLiveRegion="polite"
            style={[type.footnote, { color: form.result.ok ? colors.success : colors.danger }]}>
            {form.result.text}
          </Text>
        )}
      </View>
      <Card>
        <Row
          title="Ideas per batch"
          trailing={
            <NumberStepper
              value={config.batch}
              min={MIN_BATCH}
              max={MAX_BATCH}
              label="per batch"
              unit="ideas"
              onChange={(batch) => form.change({ batch })}
            />
          }
        />
      </Card>
      <View style={styles.actions}>
        <Button
          variant="soft"
          label={form.testing ? 'Testing' : 'Test connection'}
          disabled={form.testing || !form.key}
          onPress={form.test}
        />
        <Button label="Save" onPress={form.save} />
        {stored && <Button variant="plain" danger label="Remove key" onPress={() => setRemoving(true)} />}
      </View>
      {removing && (
        <ConfirmDialog
          title="Remove AI key?"
          body="New AI ideas, Improve and One idea stop working. Saved and pack ideas stay."
          cancel="Cancel"
          confirm="Remove"
          onCancel={() => setRemoving(false)}
          onConfirm={() => {
            setRemoving(false);
            form.remove().catch((error) => console.warn('Key not removed', error));
          }}
        />
      )}
    </>
  );
}

export default function AiProvider() {
  const styles = useStyles(makeStyles);
  const [provider, setProvider] = useState<ProviderId>(getProvider);
  return (
    <SettingsScreen title="AI provider">
      <View style={styles.choice}>
        <Segmented options={CHOICES} value={provider} onChange={setProvider} />
      </View>
      <ProviderForm key={provider} provider={provider} />
    </SettingsScreen>
  );
}

const makeStyles = ({ v, space }: Theme) => ({
  choice: { paddingHorizontal: space.s4, paddingBottom: v(10) },
  fields: { paddingHorizontal: space.s4, gap: v(10), paddingBottom: v(12) },
  actions: { paddingHorizontal: space.s4, gap: v(8), paddingTop: v(12) },
}) as const;
