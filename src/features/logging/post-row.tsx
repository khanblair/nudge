import { Link, Trash2 } from 'lucide-react-native';
import { Pressable, Text, View, type TextStyle } from 'react-native';

import { PlatformIcon } from '@/components/ui/platform-icon';
import type { HistoryPost, Post } from '@/data/posts-repo';
import { linkHost, markWords } from '@/domain/search';
import { platformName } from '@/domain/setup';
import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

/** Text with the searched words marked. */
function Marked({ text, words, style }: { text: string; words: string[]; style: TextStyle[] }) {
  const { colors, font } = useTheme();
  return (
    <Text numberOfLines={2} style={style}>
      {markWords(text, words).map((part, index) => (
        <Text key={index} style={part.hit && { backgroundColor: colors.accentSoft, ...font.semibold }}>
          {part.text}
        </Text>
      ))}
    </Text>
  );
}

type Props = {
  post: Post & Partial<Pick<HistoryPost, 'hook'>>;
  time: string;
  words?: string[];
  onPress: () => void;
  onDelete: () => void;
};

/** One logged post: a tap opens its details, the bin deletes it. */
export function PostRow({ post, time, words = [], onPress, onDelete }: Props) {
  const { colors, type } = useTheme();
  const styles = useStyles(makeStyles);
  const name = platformName(post.platformId);
  const text = post.note ?? post.hook;
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityHint="Opens the post details"
        onPress={onPress}
        style={({ pressed }) => [styles.main, pressed && { opacity: 0.6 }]}>
        <View style={[styles.tile, { backgroundColor: colors.tile }]}>
          <PlatformIcon id={post.platformId} color={colors.text} />
        </View>
        <View style={styles.flex}>
          <View style={styles.head}>
            <Marked text={name} words={words} style={[type.headline, { color: colors.text }]} />
            <Text style={[type.caption, { color: colors.textMuted }]}>{time}</Text>
          </View>
          {!!text && <Marked text={text} words={words} style={[type.subheadline, { color: colors.text }]} />}
          {!!post.link && (
            <View style={styles.link}>
              <Link size={14} strokeWidth={1.75} color={colors.accent} />
              <Text style={[type.footnote, styles.flex, { color: colors.accent }]}>
                {`${linkHost(post.link)}, saved link`}
              </Text>
            </View>
          )}
        </View>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Delete ${name} post, ${time}`}
        onPress={onDelete}
        style={({ pressed }) => [styles.bin, pressed && { opacity: 0.6 }]}>
        <Trash2 size={22} strokeWidth={1.75} color={colors.danger} />
      </Pressable>
    </View>
  );
}

const makeStyles = ({ v, radius, space, touch, sz }: Theme) => ({
  row: { minHeight: Math.max(touch, v(56)), flexDirection: 'row', alignItems: 'center', paddingRight: 4 },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.s3, paddingVertical: v(space.s2), paddingLeft: 14 },
  tile: { width: sz(32), height: sz(32), borderRadius: radius.tile, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1 },
  head: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: space.s2 },
  link: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  bin: { width: touch, height: touch, alignItems: 'center', justifyContent: 'center' },
}) as const;
