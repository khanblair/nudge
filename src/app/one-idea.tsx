import { router } from 'expo-router';
import { ChevronLeft, Layers } from 'lucide-react-native';
import { useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { PlatformIcon } from '@/components/ui/platform-icon';
import { Toast } from '@/components/ui/toast';
import { clearDraft, getDraft, saveDraft } from '@/data/drafts-repo';
import { createAiCard } from '@/data/ideas-repo';
import { FAILURE_TEXT, type AiCard, type AiFailure } from '@/domain/ai';
import { platformName } from '@/domain/setup';
import { failureOf, makeCards } from '@/features/ideas/ai-actions';
import { splitText } from '@/features/ideas/idea-text';
import { useIdea } from '@/features/ideas/use-idea';
import { Field } from '@/features/logging/field';
import type { ToastState } from '@/features/logging/use-logging';
import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

function keep(text: string) {
  try {
    if (text) saveDraft('one-idea', text);
    else clearDraft('one-idea');
  } catch (error) {
    console.warn('Draft not saved', error);
  }
}

function CardRow({ card, onUse }: { card: AiCard; onUse: () => void }) {
  const { colors, font, type } = useTheme();
  const styles = useStyles(makeStyles);
  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.line }]}>
      <View style={[styles.tile, { backgroundColor: colors.tile }]}>
        <PlatformIcon id={card.platformId} color={colors.text} />
      </View>
      <View style={styles.flex}>
        <Text style={[type.footnote, { color: colors.textMuted }]}>
          <Text style={[font.semibold, { color: colors.text }]}>{platformName(card.platformId)}</Text>
          {`, ${card.format}`}
        </Text>
        <Text style={[type.subheadline, { color: colors.text }]}>{card.text}</Text>
      </View>
      <Button variant="plain" label="Use" onPress={onUse} />
    </View>
  );
}

function useCards() {
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<AiFailure | null>(null);
  const [cards, setCards] = useState<AiCard[] | null>(null);
  const make = async (thought: string) => {
    setBusy(true);
    setFailure(null);
    try {
      setCards(await makeCards(thought));
    } catch (error) {
      setFailure(failureOf(error));
    } finally {
      setBusy(false);
    }
  };
  return { busy, failure, cards, make, clear: () => setCards(null) };
}

/** Type a thought, get one card per platform, frames 7.6 and 7.7. */
export default function OneIdea() {
  const { colors, type } = useTheme();
  const styles = useStyles(makeStyles);
  const insets = useSafeAreaInsets();
  const [thought, setThought] = useState(() => getDraft('one-idea') ?? '');
  const [toast, setToast] = useState<ToastState | null>(null);
  const { busy, failure, cards, make, clear } = useCards();
  const ideas = useIdea(setToast);
  const change = (text: string) => {
    setThought(text);
    keep(text);
  };
  const use = (card: AiCard) => {
    const text = splitText(card.text);
    const row = () => createAiCard(card.platformId, card.format, text.hook, text.caption);
    ideas.use({ ...text, platformId: card.platformId, source: 'ai', row });
  };
  return (
    <KeyboardAvoidingView behavior="padding" style={[styles.screen, { paddingTop: insets.top }]}>
      <Pressable accessibilityRole="button" onPress={cards ? clear : () => router.back()} style={styles.back}>
        <ChevronLeft size={22} strokeWidth={1.75} color={colors.accent} />
        <Text style={[type.body, { color: colors.accent }]}>{cards ? 'Back' : 'Ideas'}</Text>
      </Pressable>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.body}>
        {!cards && <Text style={[type.footnote, { color: colors.textMuted }]}>One card for each platform you use</Text>}
        <Text accessibilityRole="header" style={[type.largeTitle, { color: colors.text }]}>
          One idea
        </Text>
        {cards ? (
          cards.map((card) => <CardRow key={card.platformId} card={card} onUse={() => use(card)} />)
        ) : (
          <Field label="Type a thought" value={thought} onChangeText={change} multiline maxLength={600} />
        )}
        {failure && !cards && (
          <Text accessibilityRole="alert" style={[type.subheadline, { color: colors.danger }]}>
            {FAILURE_TEXT[failure]}
          </Text>
        )}
      </ScrollView>
      {!cards && (
        <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
          <Button
            label={busy ? 'Making cards' : 'Make cards'}
            disabled={busy || !thought.trim()}
            onPress={() => make(thought.trim())}
            icon={(color) => <Layers size={18} strokeWidth={1.75} color={color} />}
          />
        </View>
      )}
      {toast && <Toast {...toast} bottom={insets.bottom + 84} onDone={() => setToast(null)} />}
      {ideas.sheets}
    </KeyboardAvoidingView>
  );
}

const makeStyles = ({ v, sz, radius, space, touch }: Theme) => ({
  screen: { flex: 1 },
  back: { alignSelf: 'flex-start', minHeight: touch, flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.s3 },
  body: { paddingHorizontal: space.s4, paddingBottom: v(24), gap: v(10) },
  card: { flexDirection: 'row', alignItems: 'center', gap: space.s3, borderWidth: 1, borderRadius: radius.card, padding: space.s3 },
  tile: { width: sz(32), height: sz(32), borderRadius: radius.tile, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1 },
  footer: { paddingHorizontal: space.s4, paddingTop: v(8) },
}) as const;
