import { CircleAlert, Plus, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { Linking, Pressable, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Notice } from '@/components/ui/notice';
import { PlatformIcon } from '@/components/ui/platform-icon';
import { Switch } from '@/components/ui/switch';
import { useQuery } from '@/data/changes';
import { getPlatforms } from '@/data/progress-repo';
import { addSlot, getCalendarOn, listSlots, removeSlot, setCalendarOn } from '@/data/slots-repo';
import { platformName } from '@/domain/setup';
import { nextSlotStart, SLOT_MINUTES, slotTitle, slotWhen, type Slot } from '@/domain/slots';
import { SlotSheet, type NewSlot } from '@/features/phone-calendar/slot-sheet';
import { useCalendarAccess } from '@/features/phone-calendar/use-calendar-access';
import { Note, Row } from '@/features/settings/rows';
import { SettingsScreen } from '@/features/settings/screen';
import { addWeeklyEvent, askForCalendar, removeEvent } from '@/services/calendar';
import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

function load() {
  return {
    on: getCalendarOn(),
    slots: listSlots(),
    platforms: getPlatforms()
      .filter((p) => p.enabled)
      .map((p) => p.id),
  };
}

function useCalendarScreen() {
  const [allowed, setAllowed] = useCalendarAccess();
  const [refused, setRefused] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<Slot | null>(null);

  const run = async (message: string, job: () => Promise<void>) => {
    setFailure(null);
    setBusy(true);
    try {
      await job();
    } catch (error) {
      console.warn(message, error);
      setFailure(message);
    } finally {
      setBusy(false);
    }
  };

  const toggle = (on: boolean) =>
    run('Could not turn the calendar on.', async () => {
      if (!on) return setCalendarOn(false);
      const granted = await askForCalendar();
      setAllowed(granted);
      setRefused(!granted);
      if (granted) setCalendarOn(true);
    });

  const add = async (slot: NewSlot) => {
    await run('Could not add the slot to your calendar.', async () => {
      const start = nextSlotStart(slot.weekday, slot.time, new Date());
      const eventId = await addWeeklyEvent(slotTitle(slot.platformId), start, SLOT_MINUTES);
      try {
        addSlot({ ...slot, eventId });
      } catch (error) {
        // Without its row the event could never be removed from here.
        await removeEvent(eventId);
        throw error;
      }
    });
    setAdding(false);
  };

  const remove = async (slot: Slot) => {
    setRemoving(null);
    await run('Could not remove the slot from your calendar.', async () => {
      await removeEvent(slot.eventId);
      removeSlot(slot.id);
    });
  };

  return { allowed, refused, failure, setFailure, busy, adding, setAdding, removing, setRemoving, toggle, add, remove };
}

function SlotRow({ slot, onRemove }: { slot: Slot; onRemove: () => void }) {
  const { colors } = useTheme();
  const styles = useStyles(makeStyles);
  const name = platformName(slot.platformId);
  return (
    <Row
      title={name}
      subtitle={slotWhen(slot.weekday, slot.time)}
      trailing={
        <>
          <PlatformIcon id={slot.platformId} color={colors.textMuted} />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Remove ${name} slot, ${slotWhen(slot.weekday, slot.time)}`}
            onPress={onRemove}
            style={styles.remove}>
            <Trash2 size={20} strokeWidth={1.75} color={colors.danger} />
          </Pressable>
        </>
      }
    />
  );
}

/** Phone calendar switch and weekly posting slots, frames 11.6, 11.7 and 11.10. */
export default function CalendarSettings() {
  const styles = useStyles(makeStyles);
  const data = useQuery(load);
  const screen = useCalendarScreen();
  const on = data.on && screen.allowed === true;
  const off = screen.allowed === false && (screen.refused || data.on);
  return (
    <View style={styles.fill}>
      <SettingsScreen title="Calendar">
        {off && (
          <Notice
            icon={CircleAlert}
            tone="danger"
            text="Calendar is off. Allow calendar access in phone settings."
            action="Open settings"
            onAction={() => Linking.openSettings()}
          />
        )}
        {screen.failure && (
          <Notice
            icon={CircleAlert}
            tone="danger"
            text={screen.failure}
            action="Dismiss"
            onAction={() => screen.setFailure(null)}
          />
        )}
        <Card>
          <Row
            title="Phone calendar"
            trailing={<Switch value={on} onChange={screen.toggle} label="Phone calendar" />}
          />
        </Card>
        {!on && <Note>Adds posting slots and reads events you pick.</Note>}
        {on && data.slots.length > 0 && (
          <View style={styles.list}>
            <Card>
              {data.slots.map((slot) => (
                <SlotRow key={slot.id} slot={slot} onRemove={() => screen.setRemoving(slot)} />
              ))}
            </Card>
          </View>
        )}
        {on && (
          <>
            <View style={styles.add}>
              <Button
                variant="soft"
                label="Add a posting slot"
                disabled={data.platforms.length === 0}
                icon={(color) => <Plus size={18} strokeWidth={1.75} color={color} />}
                onPress={() => screen.setAdding(true)}
              />
            </View>
            <Note>Turning this off keeps your slots in the phone calendar. Remove them first to delete them.</Note>
          </>
        )}
      </SettingsScreen>
      {screen.adding && (
        <SlotSheet
          platforms={data.platforms}
          busy={screen.busy}
          onCancel={() => screen.setAdding(false)}
          onAdd={screen.add}
        />
      )}
      {screen.removing && (
        <ConfirmDialog
          title="Remove this slot?"
          body="The weekly event is deleted from your phone calendar."
          cancel="Cancel"
          confirm="Remove"
          danger
          onCancel={() => screen.setRemoving(null)}
          onConfirm={() => screen.remove(screen.removing!)}
        />
      )}
    </View>
  );
}

const makeStyles = ({ v, space, touch }: Theme) => ({
  fill: { flex: 1 },
  list: { paddingTop: v(12) },
  add: { paddingHorizontal: space.s4, paddingTop: v(12) },
  remove: { width: touch, height: touch, alignItems: 'center', justifyContent: 'center' },
}) as const;
