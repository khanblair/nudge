import { useMemo, useRef, useState } from 'react';
import { SectionList, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { useDataVersion } from '@/data/changes';
import type { HistoryPost } from '@/data/posts-repo';
import { chooserPlatforms } from '@/features/logging/chooser-platforms';
import { LogOverlay, SaveFailedNotice } from '@/features/logging/log-overlay';
import { PlatformChooser } from '@/features/logging/platform-chooser';
import { useLogging } from '@/features/logging/use-logging';
import { useNow } from '@/features/progress/use-now';
import { HistoryList, type Section } from '@/features/stats/history-list';
import { loadStats } from '@/features/stats/load-stats';
import { SearchField } from '@/features/stats/search-field';
import { StatsCounts, type Range } from '@/features/stats/stats-header';
import { TAB_BAR_HEIGHT } from '@/theme/tokens';
import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

/** How far the large title scrolls before the small one takes its place. */
const TITLE_GONE = 44;
const BAR_HEIGHT = 52;

export default function Stats() {
  const { colors, type } = useTheme();
  const styles = useStyles(makeStyles);
  const insets = useSafeAreaInsets();
  const now = useNow();
  const version = useDataVersion();
  const logging = useLogging();
  const [range, setRange] = useState<Range>('week');
  const [query, setQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const [choosing, setChoosing] = useState(false);
  const list = useRef<SectionList<HistoryPost, Section>>(null);
  // `version` is not read by loadStats; it says the database changed.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const data = useMemo(() => loadStats(now), [now, version]);
  const searching = query.trim() !== '';
  const bottom = TAB_BAR_HEIGHT + insets.bottom + 24;
  const title = (
    <Text accessibilityRole="header" style={[type.largeTitle, styles.title, { color: colors.text }]}>
      Stats
    </Text>
  );

  const search = (text: string) => {
    // The counts above the field go away while searching, so start from the top.
    if (!searching && text.trim()) list.current?.getScrollResponder()?.scrollTo({ y: 0, animated: false });
    setQuery(text);
  };

  const header = (
    <View>
      {!searching && (
        <>
          {title}
          <SaveFailedNotice logging={logging} />
          <StatsCounts data={data} range={range} onRange={setRange} />
          <Text accessibilityRole="header" style={[type.footnote, styles.history, { color: colors.textMuted }]}>
            History
          </Text>
        </>
      )}
      <View style={searching && styles.searching}>
        {searching && <SaveFailedNotice logging={logging} />}
        <SearchField value={query} onChange={search} />
      </View>
    </View>
  );

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      {(scrolled || searching) && (
        <View style={[styles.bar, { top: insets.top, backgroundColor: colors.bar, borderColor: colors.line }]}>
          <Text style={[type.headline, { color: colors.text }]}>Stats</Text>
        </View>
      )}
      {data.posts.length === 0 ? (
        <>
          {title}
          <SaveFailedNotice logging={logging} />
          <View style={styles.empty}>
            <Text style={[type.body, { color: colors.textMuted }]}>Log a post to see counts</Text>
            <Button label="Log a post" onPress={() => setChoosing(true)} />
          </View>
        </>
      ) : (
        <HistoryList
          ref={list}
          posts={data.posts}
          query={query}
          header={header}
          bottom={bottom}
          onScroll={(event) => setScrolled(event.nativeEvent.contentOffset.y > TITLE_GONE)}
          onClear={() => setQuery('')}
          onOpen={(post) => logging.setSheet({ mode: 'edit', post })}
          onDelete={logging.remove}
        />
      )}
      {choosing && (
        <PlatformChooser
          title="Log a post"
          platforms={chooserPlatforms()}
          onCancel={() => setChoosing(false)}
          onPick={(id) => {
            setChoosing(false);
            logging.log(id);
          }}
        />
      )}
      <LogOverlay logging={logging} />
    </View>
  );
}

const makeStyles = ({ v, space }: Theme) => ({
  screen: { flex: 1 },
  title: { paddingTop: v(space.s1), paddingHorizontal: space.s4, paddingBottom: v(10) },
  // Laid over the list: taking a place of its own would make the list jump.
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 1,
    height: BAR_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 1,
  },
  history: { paddingTop: v(14), paddingHorizontal: space.s8, paddingBottom: v(6) },
  searching: { paddingTop: BAR_HEIGHT + space.s3 },
  empty: { alignItems: 'center', gap: space.s3, paddingTop: v(80) },
}) as const;
