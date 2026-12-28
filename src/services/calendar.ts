import { addDays, addMinutes } from 'date-fns';
import * as Calendar from 'expo-calendar';

import { writableCalendar, type PhoneEvent } from '@/domain/slots';

export const calendarAllowed = async (): Promise<boolean> => (await Calendar.getCalendarPermissions()).granted;

export const askForCalendar = async (): Promise<boolean> => (await Calendar.requestCalendarPermissions()).granted;

const allCalendars = () => Calendar.getCalendars(Calendar.EntityTypes.EVENT);

/** The phone's calendar, or a local one when the phone has none that can be written to. */
async function targetCalendar() {
  return (
    writableCalendar(await allCalendars()) ??
    (await Calendar.createCalendar({
      title: 'Nudge',
      name: 'Nudge',
      color: '#A8490D',
      entityType: Calendar.EntityTypes.EVENT,
      source: { isLocalAccount: true, name: 'Nudge', type: 'LOCAL' },
      ownerAccount: 'Nudge',
      accessLevel: Calendar.CalendarAccessLevel.OWNER,
    }))
  );
}

/** Returns the id of a weekly event, which `removeEvent` takes away as a whole. */
export async function addWeeklyEvent(title: string, start: Date, minutes: number): Promise<string> {
  const calendar = await targetCalendar();
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const event = await calendar.createEvent({
    title,
    notes: 'Added by Nudge',
    startDate: start,
    endDate: addMinutes(start, minutes),
    timeZone,
    endTimeZone: timeZone,
    recurrenceRule: { frequency: Calendar.Frequency.WEEKLY },
  });
  return event.id;
}

/** Returns once the event is gone. Throws when it may still be there, so its slot is kept. */
export async function removeEvent(id: string) {
  if (!(await calendarAllowed())) throw new Error('No calendar access');
  let event;
  try {
    event = await Calendar.ExpoCalendarEvent.get(id);
  } catch (error) {
    // For an id that is gone the library gets null back and throws a TypeError.
    if (!(error instanceof TypeError)) throw error;
    return;
  }
  await event.delete();
}

export async function upcomingEvents(days: number, now = new Date()): Promise<PhoneEvent[]> {
  const calendars = (await allCalendars()).filter((c) => c.isVisible !== false);
  if (calendars.length === 0) return [];
  const events = await Calendar.listEvents(calendars, now, addDays(now, days));
  return events.map((e) => ({ id: e.id, title: e.title ?? '', start: new Date(e.startDate), allDay: e.allDay }));
}
