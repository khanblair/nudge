import { getReminderSwitches, getReminderTimes, getSnooze } from '@/data/reminders-repo';
import { isSetupDone } from '@/data/setup-repo';
import { getWeekRules } from '@/data/week-repo';
import { buildPlan } from '@/domain/plan';
import { weekPlatforms } from '@/features/progress/week-data';
import { hasNotificationPermission, schedulePlan } from '@/services/notifications';

async function planAndSchedule() {
  if (!isSetupDone()) return;
  if (!(await hasNotificationPermission())) return;
  const now = new Date();
  await schedulePlan(
    buildPlan({
      now,
      times: getReminderTimes(),
      on: getReminderSwitches(),
      platforms: weekPlatforms(now),
      snooze: getSnooze(),
      weeks: getWeekRules(),
    }),
  );
}

let running: Promise<void> | null = null;
let again = false;

/** One run at a time. A call during a run asks for one more, with the newest data. */
export function reschedule(): Promise<void> {
  again = true;
  running ??= (async () => {
    // A run that fails must not drop the one that was asked for while it ran.
    while (again) {
      again = false;
      await planAndSchedule().catch((error) => console.warn('Reminders not scheduled', error));
    }
    running = null;
  })();
  return running;
}
