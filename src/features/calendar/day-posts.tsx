import { format, parseISO } from 'date-fns';
import { Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { Post } from '@/data/posts-repo';
import type { LocalDate } from '@/domain/week';
import { PostRow } from '@/features/logging/post-row';
import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

type Props = {
  date: LocalDate;
  today: LocalDate;
  posts: Post[];
  /** Nothing has ever been logged. */
  firstUse: boolean;
  onAdd: () => void;
  onOpen: (post: Post) => void;
  onDelete: (post: Post) => void;
};

function Empty({ date, today, firstUse, onAdd }: Pick<Props, 'date' | 'today' | 'firstUse' | 'onAdd'>) {
  const { colors, type } = useTheme();
  const styles = useStyles(makeStyles);
  const muted = [type.body, { color: colors.textMuted }];
  // A post cannot be logged for a day that has not come.
  if (date > today) return <Text style={[muted, styles.centered]}>This day is still to come.</Text>;
  if (date === today && !firstUse) {
    return (
      <View style={styles.row}>
        <Text style={[type.body, styles.flex, { color: colors.text }]}>No posts yet today</Text>
        <Button variant="plain" label="Add one" onPress={onAdd} />
      </View>
    );
  }
  return (
    <View style={styles.centered}>
      <Text style={muted}>{firstUse ? 'No posts yet.' : 'No posts on this day.'}</Text>
      <Button label="Add one" onPress={onAdd} />
    </View>
  );
}

/** The posts of the chosen day, frames 4.2 to 4.4. */
export function DayPosts(props: Props) {
  const { date, posts, onOpen, onDelete } = props;
  const { colors, type } = useTheme();
  const styles = useStyles(makeStyles);
  const count = posts.length === 0 ? '' : `, ${posts.length} ${posts.length === 1 ? 'post' : 'posts'}`;
  return (
    <View>
      <Text accessibilityRole="header" style={[type.footnote, styles.title, { color: colors.textMuted }]}>
        {`${format(parseISO(date), 'EEEE d MMMM')}${count}`}
      </Text>
      <Card inset={60}>
        {posts.length === 0 ? (
          <Empty {...props} />
        ) : (
          posts.map((post) => (
            <PostRow
              key={post.id}
              post={post}
              time={format(new Date(post.postedAt), 'HH:mm')}
              onPress={() => onOpen(post)}
              onDelete={() => onDelete(post)}
            />
          ))
        )}
      </Card>
    </View>
  );
}

const makeStyles = ({ v, space }: Theme) => ({
  title: { paddingTop: v(14), paddingHorizontal: space.s8, paddingBottom: v(6) },
  row: { minHeight: 56, flexDirection: 'row', alignItems: 'center', paddingLeft: space.s4, paddingRight: space.s2 },
  flex: { flex: 1 },
  centered: { alignItems: 'center', textAlign: 'center', gap: space.s3, padding: space.s4 },
}) as const;
