import { format, parseISO } from 'date-fns';
import { router } from 'expo-router';
import { Bookmark, BookmarkCheck, Circle, CircleAlert, CircleCheck, Sparkles } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Notice } from '@/components/ui/notice';
import { Toast } from '@/components/ui/toast';
import { hasKey } from '@/data/ai-repo';
import { useQuery } from '@/data/changes';
import { createAiRow, removeIdea, setSaved } from '@/data/ideas-repo';
import { listSlots } from '@/data/slots-repo';
import { FAILURE_TEXT, type AiEventIdea, type AiFailure } from '@/domain/ai';
import { EVENT_DAYS, MAX_PICKED, pickableEvents, type PickableEvent } from '@/domain/slots';
import { failureOf, makeEventIdeas } from '@/features/ideas/ai-actions';
import { IconButton, IdeaCard } from '@/features/ideas/idea-card';
import { useIdea } from '@/features/ideas/use-idea';
import type { ToastState } from '@/features/logging/use-logging';
import { useCalendarAccess } from '@/features/phone-calendar/use-calendar-access';
import { Note } from '@/features/settings/rows';
import { attempt } from '@/features/settings/save';
import { SettingsScreen } from '@/features/settings/screen';
import { upcomingEvents } from '@/services/calendar';
import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

type Result = { idea: AiEventIdea; from: string };

function useEvents(allowed: boolean | null) {
  const [events, setEvents] = useState<PickableEvent[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [tries, setTries] = useState(0);
  useEffect(() => {
    if (!allowed) return;
    upcomingEvents(EVENT_DAYS)
      .then((list) => {
        setFailed(false);
        setEvents(pickableEvents(list, listSlots().map((slot) => slot.eventId)));
      })
      .catch((error) => {
        console.warn('Events not read', error);
        setFailed(true);
      });
  }, [allowed, tries]);
  return { events, failed, retry: () => setTries((n) => n + 1) };
}

function useEventIdeas() {
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<AiFailure | null>(null);
  const [results, setResults] = useState<Result[] | null>(null);
  const make = async (chosen: PickableEvent[]) => {
    setBusy(true);
    setFailure(null);
    try {
      const ideas = await makeEventIdeas(chosen.map((event) => event.title));
      // "From" comes from your own list, never from the reply.
      setResults(ideas.map((idea) => ({ idea, from: chosen[idea.event].title })));
    } catch (error) {
      setFailure(failureOf(error));
    } finally {
      setBusy(false);
    }
  };
  return { busy, failure, results, make, clear: () => setResults(null) };
}

function EventRow({ event, picked, onPress }: { event: PickableEvent; picked: boolean; onPress: () => void }) {
  const { colors, type } = useTheme();
  const styles = useStyles(makeStyles);
  const Mark = picked ? CircleCheck : Circle;
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: picked }}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.accentSoft }]}>
      <Mark size={22} strokeWidth={1.75} color={picked ? colors.accent : colors.control} />
      <View style={styles.flex}>
        <Text style={[type.body, { color: colors.text }]}>{event.title}</Text>
        <Text style={[type.footnote, { color: colors.textMuted }]}>{format(parseISO(event.date), 'EEE d MMM')}</Text>
      </View>
    </Pressable>
  );
}

type ResultsProps = { results: Result[]; onBack: () => void };

/** One card per picked event, frame 11.9. A card is stored once it is saved, used or improved. */
function Results({ results, onBack }: ResultsProps) {
  const [toast, setToast] = useState<ToastState | null>(null);
  const [saved, setSavedCards] = useState<number[]>([]);
  const ideas = useIdea(setToast);
  const rows = useRef(new Map<number, number>());
  /** Cards that were used or improved: their rows are needed after unsaving. */
  const needed = useRef(new Set<number>());
  const rowOf = ({ idea }: Result) => {
    const id = rows.current.get(idea.event) ?? createAiRow(idea.platformId, idea);
    rows.current.set(idea.event, id);
    return id;
  };
  const unsave = (result: Result) => {
    const event = result.idea.event;
    if (needed.current.has(event)) return setSaved(rowOf(result), false);
    removeIdea(rowOf(result));
    rows.current.delete(event);
  };
  const neededRow = (result: Result) => {
    needed.current.add(result.idea.event);
    return rowOf(result);
  };
  const save = (result: Result) => {
    const event = result.idea.event;
    const keep = !saved.includes(event);
    if (attempt(() => (keep ? setSaved(rowOf(result), true) : unsave(result)))) {
      setSavedCards(keep ? [...saved, event] : saved.filter((e) => e !== event));
    }
  };
  const improve = (result: Result) =>
    attempt(() => router.push({ pathname: '/idea', params: { id: String(neededRow(result)), improve: '1' } }));
  return (
    <View style={{ flex: 1 }}>
      <SettingsScreen title="Event ideas" back="Back" onBack={onBack}>
        {results.map((result) => {
          const kept = saved.includes(result.idea.event);
          return (
            <IdeaCard
              key={result.idea.event}
              idea={result.idea}
              note={`From: ${result.from}`}
              onUse={() => ideas.use({ ...result.idea, source: 'ai', row: () => neededRow(result) })}>
              <IconButton
                label={kept ? 'Remove saved idea' : 'Save idea'}
                icon={kept ? BookmarkCheck : Bookmark}
                on={kept}
                onPress={() => save(result)}
              />
              <IconButton label="Improve" icon={Sparkles} onPress={() => improve(result)} />
            </IdeaCard>
          );
        })}
      </SettingsScreen>
      {toast && <Toast {...toast} bottom={24} onDone={() => setToast(null)} />}
      {ideas.sheets}
    </View>
  );
}

/** What stands in the way, if anything does. */
function Blocked({ allowed, aiReady, failed, retry }: { allowed: boolean | null; aiReady: boolean; failed: boolean; retry: () => void }) {
  if (allowed === false) {
    return (
      <Notice
        icon={CircleAlert}
        tone="danger"
        text="Calendar is off. Allow calendar access to pick events."
        action="Open settings"
        onAction={() => router.push('/settings/calendar')}
      />
    );
  }
  if (failed) {
    return <Notice icon={CircleAlert} tone="danger" text="Could not read your calendar." action="Retry" onAction={retry} />;
  }
  if (aiReady) return null;
  return (
    <Notice
      icon={CircleAlert}
      tone="warning"
      text="Add an AI key to get ideas from events."
      action="Open settings"
      onAction={() => router.push('/settings/ai')}
    />
  );
}

/** Pick coming events, then get one idea for each, frame 11.8. */
export default function Events() {
  const { colors, type } = useTheme();
  const styles = useStyles(makeStyles);
  const [allowed] = useCalendarAccess();
  const aiReady = useQuery(hasKey);
  const { events, failed, retry } = useEvents(allowed);
  const { busy, failure, results, make, clear } = useEventIdeas();
  const [picked, setPicked] = useState<string[]>([]);

  if (results) return <Results results={results} onBack={clear} />;

  const chosen = (events ?? []).filter((event) => picked.includes(event.id));
  const toggle = (id: string) =>
    setPicked((old) => {
      if (old.includes(id)) return old.filter((x) => x !== id);
      return old.length < MAX_PICKED ? [...old, id] : old;
    });
  const label = chosen.length === 1 ? 'Get ideas for 1 event' : `Get ideas for ${chosen.length} events`;
  return (
    <SettingsScreen
      title="Pick events"
      back="Ideas"
      footer={
        <Button
          label={busy ? 'Getting ideas' : chosen.length === 0 ? 'Pick events' : label}
          disabled={busy || chosen.length === 0 || !aiReady}
          icon={(color) => <Sparkles size={18} strokeWidth={1.75} color={color} />}
          onPress={() => make(chosen)}
        />
      }>
      <Blocked allowed={allowed} aiReady={aiReady} failed={failed} retry={retry} />
      {failure && !busy && (
        <Notice icon={CircleAlert} tone="danger" text={FAILURE_TEXT[failure]} action="Retry" onAction={() => make(chosen)} />
      )}
      {allowed && events?.length === 0 && (
        <Text style={[type.body, styles.empty, { color: colors.textMuted }]}>
          {`No events in the next ${EVENT_DAYS} days.`}
        </Text>
      )}
      {allowed && !!events?.length && (
        <>
          <Card inset={52}>
            {events.map((event) => (
              <EventRow key={event.id} event={event} picked={picked.includes(event.id)} onPress={() => toggle(event.id)} />
            ))}
          </Card>
          <Note>{`Only the titles you pick are sent to the AI. Pick up to ${MAX_PICKED}.`}</Note>
        </>
      )}
    </SettingsScreen>
  );
}

const makeStyles = ({ v, space, touch }: Theme) => ({
  flex: { flex: 1 },
  row: {
    minHeight: Math.max(touch, v(56)),
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s3,
    paddingVertical: v(8),
    paddingHorizontal: space.s4,
  },
  empty: { paddingHorizontal: space.s8, textAlign: 'center', paddingTop: v(24) },
}) as const;
