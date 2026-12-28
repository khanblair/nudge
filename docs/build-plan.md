# Nudge: build plan

## How to use this plan

Build in the order below, which follows the screens in the design. Within a stage take the lowest open task. Task IDs and phases group the work; they do not set the order. A task is done only when its "done when" is checked with evidence. Add a task here before building anything not listed. Live status is in [progress-tracker.md](progress-tracker.md).

## Build order

A stage also builds whatever it needs from a later one, and the task stays open until its own "done when" passes.

| Order | Stage | Design frames | Tasks |
| --- | --- | --- | --- |
| Built | Intro and setup | I.0 to I.4, setup | T0.1, T0.4, T1.4, T1.7 |
| 1 | Home and tabs | 2.x | T0.2, T1.1, T1.2, T1.3, T2.2, T2.3, T4.1, T4.3 |
| 2 | Logging | 3.1 to 3.5 | T2.1 |
| 3 | Reminders and snooze | 3.6 to 3.8, notifications | T0.3, then T3.1 to T3.6 |
| 4 | Calendar and stats | Calendar, Stats | T2.4 to T2.6 |
| 5 | Ideas and AI | Ideas | T4.2, T4.4 to T4.11 |
| 6 | Settings and appearance | Settings | T1.5, T1.6, T4.12 |
| 7 | Quality and release | All | T0.5 to T0.8, T5.1 to T5.4 |
| 1.1.0 | Backup | 11.1 to 11.5 | T6.1, T6.2 |
| 1.2.0 | Phone calendar | 11.6 to 11.10 | T7.1, T7.2 |

## Milestones

| Milestone | Stages | Target | Can demo |
| --- | --- | --- | --- |
| M1 First usable app | 1 to 3 | Before M2 | Setup, logging, countdowns, nudges on the phone |
| M2 v1 | 4 to 7 | 28 December 2026, evening | Calendar, stats, ideas, AI, settings |
| M3 After v1 | After v1 | No date | Backup and phone calendar |

Cut order if M2 is at risk (default, not confirmed): T4.12 update check, T3.6 shortcuts, T4.10 improve, T4.6 rewrite for all, then the per-platform streak rule, then automatic batch refill (keep "Get ideas" by hand).

## Phase 0: setup and quality

Goal: an empty app installs on the phone and bad changes fail checks. Testing: each check is proved by a seeded violation.

| ID | Task | Done when |
| --- | --- | --- |
| T0.1 | git, `.gitignore`, public repo, private vulnerability reporting | Repo exists; `design/` and `.alma-snapshots/` are absent from it |
| T0.2 | Expo SDK 58 app with five empty tabs | App runs in dev |
| T0.3 | With `owner` set to `khanblair`, EAS `preview` APK of the empty app; record the phone's Android version | Installed and opened on the phone; version noted in the tracker |
| T0.4 | `lint`, `typecheck`, `test` scripts | A seeded type error fails `typecheck`; a failing test fails `test` |
| T0.5 | Code smell limits in ESLint | A seeded 80-line function fails lint |
| T0.6 | `check-slop` script over app copy and docs; it skips the word-list tables in `project-overview.md` and `code-standards.md` | A seeded slop word fails it; the current docs pass |
| T0.7 | Secret scan (gitleaks) and dependency audit (`bun audit`) | A seeded fake key fails the scan |
| T0.8 | CI workflow running T0.4 to T0.7 | A seeded violation turns CI red |

## Phase 1: data, settings, setup

Goal: every choice is stored and editable.

| ID | Task | Done when |
| --- | --- | --- |
| T1.1 | Database, migrations, repositories | Data survives a restart |
| T1.2 | Week, pace and platform choice logic | Unit tests cover week, month and year edges |
| T1.3 | Theme tokens and iOS-style UI primitives | Both themes render; touch targets at least 48 dp |
| T1.4 | Setup flow | Second launch skips it |
| T1.5 | Settings screen (all except AI) | Each value persists and takes effect |
| T1.7 | Splash, four intro slides, logo and app icon | Matches frames I.0 to I.4 on the emulator in light and dark; a second launch skips it |
| T1.6 | Ten palettes and appearance settings | Contrast test passes for all palettes in both modes; extra large clips nothing at 360 dp; choices survive a restart |

Testing: unit tests for `domain/`; repository tests for migrations.

## Phase 2: logging and progress

Goal: log a post and see where the week stands.

| ID | Task | Done when |
| --- | --- | --- |
| T2.1 | One-tap log, link and note, backfill, delete with undo | 1 tap on Home logs; toast undoes or adds details; past date changes that week |
| T2.2 | Home countdowns | Matches hand-worked examples |
| T2.3 | Streak, three rules, weekly target history | Table tests pass; editing a target leaves past weeks unchanged |
| T2.4 | Calendar | Green, red and grey follow F5 |
| T2.5 | Stats and history | Week and month counts match the history |
| T2.6 | History search and haptic tick | Multi-word search works; switch silences the tick |

Testing: unit tests for streak; manual check of each screen at 360 dp.

## Phase 3: nudges

Goal: the phone reminds you at the right times.

| ID | Task | Done when |
| --- | --- | --- |
| T3.1 | Permissions, channel, exact alarm | Prompt appears; denial shows a banner |
| T3.2 | 30-day planner and scheduler | Unit tests for the plan; logging removes a follow-up |
| T3.3 | Sunday summary | Text matches the counts |
| T3.4 | APK on the phone | Reminder and follow-up arrive on time, also after reboot and with battery saver |
| T3.5 | Posted and snooze buttons | All choices work with the app closed; a log does not drop a snooze |
| T3.6 | Icon shortcuts | Both open the right screen from a closed app |

Testing: planner unit tests; on the phone set times a few minutes ahead. To force a follow-up on any day, set one target to 7 or more.

## Phase 4: ideas and AI

Goal: there is always something to post.

| ID | Task | Done when |
| --- | --- | --- |
| T4.1 | Idea pack with topic slots and recycling; idea card on Home | Home and Ideas show ideas in airplane mode, also after every template was used |
| T4.2 | Own saved ideas, within the platform's post length | Add, edit, delete work; the counter matches `domain/limits.ts` |
| T4.3 | Use idea, open platform, "Posted?" | Each of the six opens on the phone or falls back to the website; question survives a force-close |
| T4.4 | AI client, key storage, default models from provider docs | Real key returns valid cards from both presets; `http` refused |
| T4.5 | Batch and refill | Refill runs once per platform per day at most |
| T4.6 | One idea for all platforms | One card per enabled platform |
| T4.7 | Test AI connection | Wrong key, wrong URL and no network give different messages |
| T4.8 | Fill-in templates and draft autosave | Blanks fill; text survives a force-close |
| T4.9 | Share into Nudge | Shared text and links save as ideas, app closed or open |
| T4.10 | Improve with undo | Undo restores the exact text |
| T4.11 | Idea search | Multi-word search works |
| T4.12 | Update check | A newer test release is offered; offline is silent |

Testing: client tests with a fake server reply, including malformed output.

## Phase 5: release v1

Goal: a safe, usable 1.0.0 on the phone.

| ID | Task | Done when |
| --- | --- | --- |
| T5.1 | Release security checklist | All items in security.md pass |
| T5.2 | Accessibility, theme and large-text pass | Checklist in ui-rules.md passes |
| T5.3 | Fix list from a day of use | No open blocker |
| T5.4 | Version 1.0.0 APK, attached to a GitHub release | Installed; every item below passes |

Phone checklist: setup, log, restart, countdowns, three nudges, AI with key, pack offline, every setting.

## Phase 6: backup

Goal: history survives a lost phone. Testing: export and import round-trip test, then a restart check on the phone.

| ID | Task | Done when |
| --- | --- | --- |
| T6.1 | Manual export and import | Import on a clean install restores counts; key absent from file |
| T6.2 | Automatic backup file to a chosen folder | File updates after a change, also after restart |

## Phase 7: phone calendar

Goal: posting fits the calendar. Testing: unit test of what is sent to AI, then event creation on the phone.

| ID | Task | Done when |
| --- | --- | --- |
| T7.1 | Add chosen posting slots as events | Event appears in the phone calendar |
| T7.2 | Ideas from picked events | Only picked titles are sent |
