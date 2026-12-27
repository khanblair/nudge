import { format, isToday } from 'date-fns';
import { ChevronRight, CircleAlert, RotateCw } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Notice } from '@/components/ui/notice';
import { Sheet } from '@/components/ui/sheet';
import { POST_LIMITS, postLength } from '@/domain/limits';
import { platformName } from '@/domain/setup';
import { clearDraft, getDraft, saveDraft } from '@/data/drafts-repo';
import { updatePost, type Post, type PostInput } from '@/data/posts-repo';
import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

import { DateWheel } from './date-wheel';
import { Field } from './field';
import { logPost, saveFailure } from './log-post';
import { PlatformChooser, type ChooserPlatform } from './platform-chooser';
import type { SheetTarget } from './use-logging';

function Row({ label, value, onPress }: { label: string; value: string; onPress: () => void }) {
  const { colors, type } = useTheme();
  const styles = useStyles(makeStyles);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}, ${value}`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.accentSoft }]}>
      <Text style={[type.body, styles.label, { color: colors.text }]}>{label}</Text>
      <Text style={[type.body, { color: colors.textMuted }]}>{value}</Text>
      <ChevronRight size={18} strokeWidth={1.75} color={colors.textMuted} />
    </Pressable>
  );
}

/** Typed link and note are kept until the post is saved, so closing the app loses nothing. */
function useTypedText(post: Post | null) {
  const key = `post:${post?.id ?? 'new'}`;
  const [text, setText] = useState(() => {
    const stored = getDraft(key);
    const draft = stored ? (JSON.parse(stored) as { link: string; note: string }) : null;
    return { link: draft?.link ?? post?.link ?? '', note: draft?.note ?? post?.note ?? '', restored: !!draft };
  });
  const change = (patch: { link?: string; note?: string }) => {
    const next = { ...text, ...patch };
    setText(next);
    try {
      saveDraft(key, JSON.stringify({ link: next.link, note: next.note }));
    } catch (error) {
      console.warn('Draft not saved', error);
    }
  };
  return { ...text, change, clear: () => clearDraft(key) };
}

function usePostForm(target: SheetTarget, onClose: () => void) {
  const post = target.mode === 'edit' ? target.post : null;
  const [platformId, setPlatformId] = useState(target.mode === 'edit' ? target.post.platformId : target.platformId);
  const [date, setDate] = useState(target.mode === 'edit' ? new Date(target.post.postedAt) : target.date);
  const typed = useTypedText(post);
  const { link, note } = typed;
  const [error, setError] = useState<string | null>(null);
  // Changing the platform can leave a note longer than the new one allows; nothing is cut.
  const limit = POST_LIMITS[platformId];
  const length = postLength(platformId, note);
  const over = length > limit;
  // Typed text stays on screen when the save fails.
  const save = () => {
    if (over) return;
    const input: PostInput = { platformId, postedAt: date, link, note };
    try {
      if (post) updatePost(post.id, input);
      else logPost(input);
      typed.clear();
      onClose();
    } catch (failure) {
      setError(`Not saved. ${saveFailure(failure)}`);
    }
  };
  const setLink = (value: string) => typed.change({ link: value });
  const setNote = (value: string) => typed.change({ note: value });
  const fields = { link, setLink, note, setNote, restored: typed.restored };
  return { post, platformId, setPlatformId, date, setDate, ...fields, error, save, limit, length, over };
}

type Props = {
  target: SheetTarget;
  platforms: ChooserPlatform[];
  onClose: () => void;
  onDelete: (post: Post) => void;
};

/** Frames 3.1 to 3.3: details of a logged post, or a post from an earlier day. */
export function LogSheet({ target, platforms, onClose, onDelete }: Props) {
  const styles = useStyles(makeStyles);
  const form = usePostForm(target, onClose);
  const [open, setOpen] = useState<'platform' | 'date' | null>(null);
  const [details, setDetails] = useState(target.mode === 'edit' || form.restored);
  const when = isToday(form.date) ? `Today, ${format(form.date, 'HH:mm')}` : format(form.date, 'EEE d MMMM');
  return (
    <Sheet title={target.mode === 'edit' ? 'Post details' : 'Add a past post'} onCancel={onClose}>
      <View style={styles.body}>
        <Card>
          <Row label="Platform" value={platformName(form.platformId)} onPress={() => setOpen('platform')} />
          <Row label="Date" value={when} onPress={() => setOpen(open === 'date' ? null : 'date')} />
        </Card>
        {open === 'date' && <DateWheel value={form.date} onChange={form.setDate} />}
        {!!form.error && (
          <Notice
            icon={CircleAlert}
            tone="danger"
            text={form.error}
            action="Retry"
            actionIcon={RotateCw}
            onAction={form.save}
          />
        )}
        {details && <Details form={form} />}
      </View>
      <View style={styles.actions}>
        {!details && <Button variant="plain" label="Add link or note" onPress={() => setDetails(true)} />}
        <Button label={target.mode === 'edit' ? 'Save' : 'Save post'} disabled={form.over} onPress={form.save} />
        {form.post && <Button variant="plain" danger label="Delete post" onPress={() => onDelete(form.post!)} />}
      </View>
      {open === 'platform' && (
        <PlatformChooser
          title="Platform"
          platforms={platforms}
          onCancel={() => setOpen(null)}
          onPick={(id) => (form.setPlatformId(id), setOpen(null))}
        />
      )}
    </Sheet>
  );
}

function Details({ form }: { form: ReturnType<typeof usePostForm> }) {
  const styles = useStyles(makeStyles);
  return (
    <View style={styles.fields}>
      <Field
        label="Link, optional"
        placeholder="Paste the post address"
        value={form.link}
        onChangeText={form.setLink}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="url"
        maxLength={2048}
      />
      <Field
        label="Note, optional"
        placeholder="What was it about?"
        value={form.note}
        onChangeText={form.setNote}
        multiline
        // Typing stops at the platform's limit; an older, longer note can still be shortened.
        maxLength={Math.max(form.limit, form.note.length)}
        count={{
          over: form.over,
          text: form.over
            ? `${platformName(form.platformId)} allows ${form.limit}. Remove ${form.length - form.limit}.`
            : `${form.length} of ${form.limit}`,
        }}
      />
    </View>
  );
}

const makeStyles = ({ v, space }: Theme) => ({
  body: { gap: space.s3 },
  row: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: space.s3, paddingLeft: space.s4, paddingRight: space.s3 },
  label: { flex: 1 },
  fields: { paddingHorizontal: space.s4, gap: 10 },
  actions: { paddingTop: v(14), paddingHorizontal: space.s4, gap: space.s1 },
}) as const;
