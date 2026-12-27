import { Check, CircleAlert, Sparkles } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { Button } from '@/components/ui/button';
import { ChoiceChip } from '@/components/ui/chip';
import { clearDraft, getDraft, saveDraft } from '@/data/drafts-repo';
import { getPlatforms } from '@/data/progress-repo';
import { FAILURE_TEXT } from '@/domain/ai';
import { POST_LIMITS, postLength } from '@/domain/limits';
import { platformName, type PlatformId } from '@/domain/setup';
import { Field } from '@/features/logging/field';
import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

import { failureOf, improve } from './ai-actions';

export type FormValue = { text: string; platformId: PlatformId | null };

function readDraft(key: string): FormValue | null {
  const stored = getDraft(key);
  return stored ? (JSON.parse(stored) as FormValue) : null;
}

/** Keeps the draft in step with the form. A full phone loses the draft, not the typed text. */
function keep(key: string, initial: FormValue, value: FormValue) {
  try {
    if (value.text === initial.text && value.platformId === initial.platformId) clearDraft(key);
    else saveDraft(key, JSON.stringify(value));
  } catch (error) {
    console.warn('Draft not saved', error);
  }
}

function useDraft(key: string, initial: FormValue) {
  const [restored, setRestored] = useState(() => readDraft(key));
  const [value, setValue] = useState<FormValue>(restored ?? initial);
  const change = (patch: Partial<FormValue>) =>
    setValue((old) => {
      const next = { ...old, ...patch };
      keep(key, initial, next);
      return next;
    });
  const discard = () => {
    setRestored(null);
    setValue(initial);
    keep(key, initial, initial);
  };
  return { value, change, restored: restored !== null, discard };
}

/** Improve rewrites the text; Undo puts back exactly what was there. */
function useImprove(value: FormValue, change: (patch: Partial<FormValue>) => void) {
  const [busy, setBusy] = useState(false);
  const [before, setBefore] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const run = async () => {
    const original = value.text;
    setBusy(true);
    setFailure(null);
    try {
      const better = await improve(original, value.platformId);
      setBefore(original);
      change({ text: better });
    } catch (error) {
      setFailure(FAILURE_TEXT[failureOf(error)]);
    } finally {
      setBusy(false);
    }
  };
  const undo = () => {
    if (before !== null) change({ text: before });
    setBefore(null);
  };
  return { busy, failure, run, undo, improved: before !== null };
}

type Props = {
  draftKey: string;
  initial: FormValue;
  /** True when it was saved; only then is the draft dropped. */
  onSave: (value: FormValue) => boolean;
  /** Offers "Improve", and starts it at once when `start` is set. */
  withImprove?: { start: boolean };
  /** Shows the platform chips. */
  withPlatform?: boolean;
  /** The draft is the content just shared in, so it is not announced as restored. */
  quiet?: boolean;
};

export function IdeaForm({ draftKey, initial, onSave, withImprove, withPlatform, quiet }: Props) {
  const { colors, type } = useTheme();
  const styles = useStyles(makeStyles);
  const draft = useDraft(draftKey, initial);
  const { value } = draft;
  const rewrite = useImprove(value, draft.change);
  const started = useRef(false);
  useEffect(() => {
    if (!withImprove?.start || started.current) return;
    started.current = true;
    rewrite.run();
  });

  const limit = value.platformId ? POST_LIMITS[value.platformId] : null;
  const length = value.platformId ? postLength(value.platformId, value.text) : 0;
  const over = limit !== null && length > limit;
  const save = () => {
    if (onSave(value)) keep(draftKey, value, value);
  };
  return (
    <View style={styles.form}>
      {draft.restored && !quiet && (
        <View style={[styles.banner, { backgroundColor: colors.accentSoft }]}>
          <Text style={[type.subheadline, styles.flex, { color: colors.text }]}>Draft restored</Text>
          <Button variant="plain" label="Discard draft" onPress={draft.discard} />
        </View>
      )}
      {rewrite.failure && (
        <View accessibilityRole="alert" style={[styles.banner, { backgroundColor: colors.surface }]}>
          <CircleAlert size={18} strokeWidth={1.75} color={colors.danger} />
          <Text style={[type.subheadline, styles.flex, { color: colors.text }]}>
            {`Could not improve. ${rewrite.failure} Your text is unchanged.`}
          </Text>
        </View>
      )}
      <Field
        label="Idea"
        value={value.text}
        onChangeText={(text) => draft.change({ text })}
        multiline
        // The rewrite replaces this text, so it is held still while that runs.
        editable={!rewrite.busy}
        count={limit === null ? undefined : { text: `${length} of ${limit}`, over }}
      />
      <Text style={[type.footnote, { color: colors.textMuted }]}>Saved as you type.</Text>
      {withPlatform && (
        <>
          <Text style={[type.footnote, { color: colors.textMuted }]}>Platform, optional</Text>
          <View style={styles.chips}>
            <ChoiceChip label="Any" selected={!value.platformId} onPress={() => draft.change({ platformId: null })} />
            {getPlatforms()
              .filter((p) => p.enabled)
              .map((p) => (
                <ChoiceChip
                  key={p.id}
                  label={platformName(p.id)}
                  selected={value.platformId === p.id}
                  onPress={() => draft.change({ platformId: p.id })}
                />
              ))}
          </View>
        </>
      )}
      {rewrite.improved && (
        <Animated.View
          entering={FadeInDown.duration(200)}
          style={[styles.banner, styles.pill, { backgroundColor: colors.surface, borderColor: colors.line }]}>
          <Check size={18} strokeWidth={2} color={colors.success} />
          <Text style={[type.subheadline, styles.flex, { color: colors.text }]}>Improved</Text>
          <Pressable accessibilityRole="button" onPress={rewrite.undo} style={styles.undo}>
            <Text style={[type.button, { color: colors.accent }]}>Undo</Text>
          </Pressable>
        </Animated.View>
      )}
      {withImprove && (
        <Button
          variant="soft"
          label={rewrite.busy ? 'Improving' : 'Improve'}
          disabled={rewrite.busy || !value.text.trim()}
          onPress={rewrite.run}
          icon={(color) => <Sparkles size={18} strokeWidth={1.75} color={color} />}
        />
      )}
      <Button label="Save idea" disabled={!value.text.trim() || over || rewrite.busy} onPress={save} />
    </View>
  );
}

const makeStyles = ({ v, radius, space, touch }: Theme) => ({
  form: { paddingHorizontal: space.s4, gap: v(10) },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s2,
    borderRadius: radius.tile,
    paddingLeft: space.s4,
    paddingRight: space.s2,
    paddingVertical: v(4),
    minHeight: touch,
  },
  pill: { borderWidth: 1, borderRadius: radius.card },
  undo: { minHeight: touch, justifyContent: 'center', paddingHorizontal: space.s2 },
  flex: { flex: 1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s2 },
}) as const;
