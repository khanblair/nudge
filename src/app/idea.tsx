import { router, useLocalSearchParams } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { createIdea, getIdea, updateIdea } from '@/data/ideas-repo';
import { IdeaForm, type FormValue } from '@/features/ideas/idea-form';
import { joinText, splitText } from '@/features/ideas/idea-text';
import { attempt } from '@/features/settings/save';
import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

const leave = () => (router.canGoBack() ? router.back() : router.replace('/ideas'));

/** Edit a saved idea, or finish one shared from another app, frames 7.3, 7.9 and 7.10. */
export default function IdeaScreen() {
  const { colors, type } = useTheme();
  const styles = useStyles(makeStyles);
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ id?: string; improve?: string; shared?: string; at?: string }>();
  const [idea] = useState(() => (params.id ? getIdea(Number(params.id)) : null));
  const editing = idea !== null;
  const initial: FormValue = idea
    ? { text: joinText(idea), platformId: idea.platformId }
    : { text: '', platformId: null };
  const save = (value: FormValue) => {
    const text = { ...splitText(value.text), platformId: value.platformId };
    const saved = attempt(() => {
      if (idea) updateIdea(idea.id, text);
      else createIdea(params.shared ? 'shared' : 'own', text);
    });
    if (saved) leave();
    return saved;
  };
  return (
    <KeyboardAvoidingView behavior="padding" style={[styles.screen, { paddingTop: insets.top }]}>
      <View style={[styles.bar, { backgroundColor: colors.bar, borderColor: colors.line }]}>
        <Text accessibilityRole="header" style={[type.headline, styles.title, { color: colors.text }]}>
          {editing ? 'Edit idea' : 'New idea'}
        </Text>
        <Pressable accessibilityRole="button" onPress={leave} style={styles.back}>
          {editing && <ChevronLeft size={22} strokeWidth={1.75} color={colors.accent} />}
          <Text style={[type.body, { color: colors.accent }]}>{editing ? 'Ideas' : 'Cancel'}</Text>
        </Pressable>
      </View>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingTop: 12, paddingBottom: insets.bottom + 24 }}>
        <IdeaForm
          // A second share while this is open starts the form again from the draft.
          key={params.at ?? ''}
          draftKey={idea ? `idea:${idea.id}` : 'idea:new'}
          initial={initial}
          onSave={save}
          withPlatform={!editing}
          withImprove={editing ? { start: params.improve === '1' } : undefined}
          quiet={params.shared === 'new'}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const makeStyles = ({ space, touch }: Theme) => ({
  screen: { flex: 1 },
  bar: { minHeight: 52, justifyContent: 'center', borderBottomWidth: 1 },
  title: { position: 'absolute', left: 96, right: 96, textAlign: 'center' },
  back: { alignSelf: 'flex-start', minHeight: touch, flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.s3 },
}) as const;
