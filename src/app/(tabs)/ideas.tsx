import { router, useFocusEffect } from 'expo-router';
import { Bookmark, BookmarkCheck, CalendarDays, Layers, Plus, Sparkles, Trash2 } from 'lucide-react-native';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { ChoiceChip } from '@/components/ui/chip';
import { Segmented } from '@/components/ui/segmented';
import { Sheet } from '@/components/ui/sheet';
import { Toast } from '@/components/ui/toast';
import { useQuery } from '@/data/changes';
import {
  createIdea,
  removeIdea,
  restoreIdea,
  setSaved,
  toggleSaved,
  type StoredIdea,
} from '@/data/ideas-repo';
import { getCalendarOn } from '@/data/slots-repo';
import { platformName, type PlatformId } from '@/domain/setup';
import { AiBanner } from '@/features/ideas/ai-banner';
import { IconButton, IdeaCard } from '@/features/ideas/idea-card';
import { IdeaForm, type FormValue } from '@/features/ideas/idea-form';
import { splitText } from '@/features/ideas/idea-text';
import { filterIdeas, loadIdeas, type IdeasData, type Tab } from '@/features/ideas/load-ideas';
import { useIdea, usablePack, type Usable } from '@/features/ideas/use-idea';
import type { ToastState } from '@/features/logging/use-logging';
import { attempt } from '@/features/settings/save';
import { SearchField } from '@/features/stats/search-field';
import { TAB_BAR_HEIGHT } from '@/theme/tokens';
import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

const TABS: { key: Tab; label: string }[] = [
  { key: 'ai', label: 'AI' },
  { key: 'saved', label: 'Saved' },
  { key: 'pack', label: 'Pack' },
];

type Item = IdeasData['pack'][number] | StoredIdea;

const isStored = (item: Item): item is StoredIdea => 'id' in item;
const improveRow = (id: number) => router.push({ pathname: '/idea', params: { id: String(id), improve: '1' } });

type CardProps = { item: Item; onUse: (idea: Usable) => void; onRemove: (idea: StoredIdea) => void; tab: Tab };

/** One idea with the buttons its tab needs, frames 6.1 to 6.3. */
function Entry({ item, onUse, onRemove, tab }: CardProps) {
  if (!isStored(item)) {
    const idea = { ...item, platformId: item.platform };
    return (
      <IdeaCard idea={idea} note="Pack, filled from your niche" onUse={() => onUse(usablePack(item))}>
        <IconButton
          label={item.saved ? 'Remove saved idea' : 'Save idea'}
          icon={item.saved ? BookmarkCheck : Bookmark}
          on={item.saved}
          onPress={() => attempt(() => toggleSaved(item))}
        />
        <IconButton label="Improve" icon={Sparkles} onPress={() => improveRow(usablePack(item).row())} />
      </IdeaCard>
    );
  }
  const use = () => onUse({ ...item, row: () => item.id });
  if (tab === 'ai') {
    return (
      <IdeaCard idea={item} onUse={use}>
        <IconButton label="Save idea" icon={Bookmark} onPress={() => attempt(() => setSaved(item.id, true))} />
        <IconButton label="Improve" icon={Sparkles} onPress={() => improveRow(item.id)} />
      </IdeaCard>
    );
  }
  // Your own and shared ideas have nowhere else to go, so unsaving one removes it.
  const unsave = () =>
    item.source === 'own' || item.source === 'shared' ? onRemove(item) : attempt(() => setSaved(item.id, false));
  return (
    <IdeaCard idea={item} onUse={use} onOpen={() => router.push({ pathname: '/idea', params: { id: String(item.id) } })}>
      <IconButton label="Remove saved idea" icon={BookmarkCheck} on onPress={unsave} />
      <IconButton label="Delete idea" icon={Trash2} danger onPress={() => onRemove(item)} />
    </IdeaCard>
  );
}

function Chips({ data, value, onChange }: { data: IdeasData; value: PlatformId | null; onChange: (id: PlatformId | null) => void }) {
  const styles = useStyles(makeStyles);
  return (
    <View style={styles.chips}>
      <ChoiceChip label="All" selected={!value} onPress={() => onChange(null)} />
      {data.platforms.map((id) => (
        <ChoiceChip key={id} label={platformName(id)} selected={value === id} onPress={() => onChange(id)} />
      ))}
    </View>
  );
}

function Empty({ tab, searching, onClear, onAdd }: { tab: Tab; searching: boolean; onClear: () => void; onAdd: () => void }) {
  const { colors, type } = useTheme();
  const styles = useStyles(makeStyles);
  const text = searching ? 'No match' : tab === 'saved' ? 'No saved ideas. Add one.' : 'Nothing here yet.';
  return (
    <View style={styles.empty}>
      <Text style={[type.body, { color: colors.textMuted }]}>{text}</Text>
      {searching && <Button variant="soft" label="Clear search" onPress={onClear} />}
      {!searching && tab === 'saved' && <Button label="Add an idea" onPress={onAdd} />}
    </View>
  );
}

/** The list for a tab. With no AI key, the AI tab shows pack ideas under the notice. */
function itemsFor(data: IdeasData, tab: Tab): Item[] {
  if (tab === 'saved') return data.saved;
  if (tab === 'pack') return data.pack;
  return data.hasKey ? data.ai : data.pack;
}

export default function Ideas() {
  const { colors, type } = useTheme();
  const styles = useStyles(makeStyles);
  const insets = useSafeAreaInsets();
  const data = useQuery(loadIdeas);
  const calendarOn = useQuery(getCalendarOn);
  const [tab, setTab] = useState<Tab>('ai');
  const [platform, setPlatform] = useState<PlatformId | null>(null);
  const [query, setQuery] = useState('');
  const [adding, setAdding] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const ideas = useIdea(setToast);
  // The sheet shares its draft with the New idea screen, so it closes when another screen covers this one.
  useFocusEffect(useCallback(() => () => setAdding(false), []));

  const cards = itemsFor(data, tab).map((item) =>
    isStored(item) ? { item, ...item } : { item, ...item, platformId: item.platform },
  );
  const shown = filterIdeas(cards, platform, query).map((card) => card.item);
  const itemTab: Tab = tab === 'ai' && !data.hasKey ? 'pack' : tab;

  const remove = (idea: StoredIdea) => {
    attempt(() => removeIdea(idea.id));
    const undo = () => {
      attempt(() => restoreIdea(idea));
      setToast(null);
    };
    setToast({ message: 'Idea deleted', icon: Trash2, actions: [{ label: 'Undo', onPress: undo }] });
  };
  const add = (value: FormValue) => {
    const saved = attempt(() => createIdea('own', { ...splitText(value.text), platformId: value.platformId }));
    if (saved) {
      setAdding(false);
      setTab('saved');
    }
    return saved;
  };

  const headerButton = (label: string, Icon: typeof Plus, onPress: () => void) => (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={styles.headerButton}>
      <Icon size={24} strokeWidth={1.75} color={colors.accent} />
    </Pressable>
  );
  const header = (
    <View>
      <View style={styles.header}>
        <Text accessibilityRole="header" style={[type.largeTitle, styles.flex, { color: colors.text }]}>
          Ideas
        </Text>
        {calendarOn && headerButton('Ideas from your calendar', CalendarDays, () => router.push('/events'))}
        {headerButton('One idea for all platforms', Layers, () => router.push('/one-idea'))}
        {headerButton('Add an idea', Plus, () => setAdding(true))}
      </View>
      <SearchField value={query} onChange={setQuery} label="Search ideas" />
      <View style={styles.tabs}>
        <Segmented options={TABS} value={tab} onChange={setTab} />
      </View>
      <Chips data={data} value={platform} onChange={setPlatform} />
      {tab === 'ai' && <AiBanner data={data} platform={platform} />}
      {tab !== 'ai' && (
        <Text style={[type.footnote, styles.label, { color: colors.textMuted }]}>
          {tab === 'saved' ? 'Your saved ideas' : 'Shipped with the app'}
        </Text>
      )}
    </View>
  );

  return (
    <View style={[styles.flex, { paddingTop: insets.top }]}>
      <FlatList
        data={shown}
        keyExtractor={(item) => (isStored(item) ? `row-${item.id}` : `${item.templateId}-${item.niche}`)}
        ListHeaderComponent={header}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: TAB_BAR_HEIGHT + insets.bottom + 88 }}
        renderItem={({ item }) => <Entry item={item} tab={itemTab} onUse={ideas.use} onRemove={remove} />}
        ListEmptyComponent={
          <Empty tab={tab} searching={!!query.trim()} onClear={() => setQuery('')} onAdd={() => setAdding(true)} />
        }
      />
      {toast && <Toast {...toast} bottom={TAB_BAR_HEIGHT + insets.bottom + 12} onDone={() => setToast(null)} />}
      {adding && (
        <Sheet title="New idea" onCancel={() => setAdding(false)}>
          <IdeaForm draftKey="idea:new" initial={{ text: '', platformId: null }} onSave={add} withPlatform />
        </Sheet>
      )}
      {ideas.sheets}
    </View>
  );
}

const makeStyles = ({ v, space, touch }: Theme) => ({
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingTop: v(4), paddingLeft: space.s4, paddingRight: space.s2, paddingBottom: v(8) },
  headerButton: { width: touch, height: touch, alignItems: 'center', justifyContent: 'center' },
  tabs: { paddingHorizontal: space.s4, paddingTop: v(10), paddingBottom: v(10) },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s2, paddingHorizontal: space.s4 },
  label: { paddingTop: v(12), paddingHorizontal: space.s8 },
  empty: { alignItems: 'center', gap: space.s3, paddingTop: v(48), paddingHorizontal: space.s4 },
}) as const;
