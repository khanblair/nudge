import { format, parseISO } from 'date-fns';
import { useMemo, type ReactElement, type Ref } from 'react';
import { SectionList, Text, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';

import { Button } from '@/components/ui/button';
import type { HistoryPost, Post } from '@/data/posts-repo';
import { matchesAll, searchWords } from '@/domain/search';
import { platformName } from '@/domain/setup';
import { PostRow } from '@/features/logging/post-row';
import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

export type Section = { title: string; data: HistoryPost[] };

/** Search gives one flat list; otherwise the posts are grouped by day, newest first. */
function sectionsOf(posts: HistoryPost[], words: string[]): Section[] {
  if (words.length > 0) {
    const found = posts.filter((p) =>
      matchesAll(words, [platformName(p.platformId), p.note, p.link, p.hook, p.caption, p.hashtags]),
    );
    if (found.length === 0) return [];
    return [{ title: `${found.length} ${found.length === 1 ? 'result' : 'results'}`, data: found }];
  }
  const sections: Section[] = [];
  for (const post of posts) {
    const title = format(parseISO(post.localDate), 'EEEE d MMMM');
    const last = sections[sections.length - 1];
    if (last?.title === title) last.data.push(post);
    else sections.push({ title, data: [post] });
  }
  return sections;
}

type Props = {
  posts: HistoryPost[];
  query: string;
  header: ReactElement;
  bottom: number;
  ref: Ref<SectionList<HistoryPost, Section>>;
  onScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
  onClear: () => void;
  onOpen: (post: Post) => void;
  onDelete: (post: Post) => void;
};

/** Frames 5.3 to 5.5. Only the rows near the screen are drawn. */
export function HistoryList({ ref, posts, query, header, bottom, onScroll, onClear, onOpen, onDelete }: Props) {
  const { colors, type } = useTheme();
  const styles = useStyles(makeStyles);
  const words = useMemo(() => searchWords(query), [query]);
  const sections = useMemo(() => sectionsOf(posts, words), [posts, words]);
  const searching = words.length > 0;
  return (
    <SectionList
      ref={ref}
      sections={sections}
      keyExtractor={(post) => String(post.id)}
      ListHeaderComponent={header}
      contentContainerStyle={{ paddingBottom: bottom }}
      keyboardShouldPersistTaps="handled"
      stickySectionHeadersEnabled={false}
      onScroll={onScroll}
      scrollEventThrottle={32}
      renderSectionHeader={({ section }) => (
        <Text accessibilityRole="header" style={[type.footnote, styles.title, { color: colors.textMuted }]}>
          {section.title}
        </Text>
      )}
      renderItem={({ item, index, section }) => (
        // Rows of one section are drawn one by one, so each draws its own side of the card.
        <View
          style={[
            styles.item,
            { backgroundColor: colors.surface, borderColor: colors.line },
            index === 0 && styles.first,
            index === section.data.length - 1 && styles.last,
          ]}>
          {index > 0 && <View style={[styles.line, { backgroundColor: colors.line }]} />}
          <PostRow
            post={item}
            words={words}
            time={format(new Date(item.postedAt), searching ? 'EEE d MMM, HH:mm' : 'HH:mm')}
            onPress={() => onOpen(item)}
            onDelete={() => onDelete(item)}
          />
        </View>
      )}
      ListEmptyComponent={
        searching ? (
          <View style={styles.none}>
            <Text style={[type.body, { color: colors.textMuted }]}>No match</Text>
            <Button variant="soft" label="Clear search" onPress={onClear} />
          </View>
        ) : undefined
      }
    />
  );
}

const makeStyles = ({ v, radius, space }: Theme) => ({
  title: { paddingTop: v(14), paddingHorizontal: space.s8, paddingBottom: v(6) },
  item: { marginHorizontal: space.s4, borderLeftWidth: 1, borderRightWidth: 1, overflow: 'hidden' },
  first: { borderTopWidth: 1, borderTopLeftRadius: radius.card, borderTopRightRadius: radius.card },
  last: { borderBottomWidth: 1, borderBottomLeftRadius: radius.card, borderBottomRightRadius: radius.card },
  line: { height: 1, marginLeft: 60 },
  none: { alignItems: 'center', gap: space.s3, paddingTop: v(space.s8) },
}) as const;
