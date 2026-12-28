# Nudge: architecture

## Stack (locked)

React Native with Expo SDK 58, TypeScript, SQLite, local notifications, no server. Reasons are under Key decisions.

## System diagram

```
 +------------------------- Android phone --------------------------+
 |  Nudge app (UI -> features -> domain -> data)                    |
 |     |            |                |                  |           |
 |  SQLite     Secure storage   Alarm manager     Social apps       |
 |             (AI key)         (notifications)   (opened by link)  |
 +-----|------------------------------------------------------------+
       | HTTPS, only when AI is used
   DeepSeek API  or  OpenRouter API  or  your own compatible URL
```

## Processes

| Process | Runs on | Job | Restart |
| --- | --- | --- | --- |
| App (JavaScript) | Phone | Everything | Android may stop it; state is in SQLite |
| Notification alarms | Android | Fire scheduled nudges | Set again after reboot by expo-notifications (verify, T3.4) |

There is no background job of our own.

## Modules and ownership

| Module | Owns | Exposes |
| --- | --- | --- |
| `domain/` | Week, pace, streak, platform choice, post length limits, notification plan. Pure functions | Typed functions, no I/O |
| `data/` | Database, migrations, queries | Repositories |
| `services/ai` | One chat request with timeout and retry; prompts and reply checks are in `domain/ai` | `chat` |
| `services/notifications` | Permissions, channel, buttons, scheduling, taps | `schedulePlan`, `onReminderTap` |
| `services/secrets` | API key with the host it was typed for | `saveKey`, `readKey`, `deleteKey` |
| `services/platforms` | Links and copy per platform | `openPlatform` |
| `services/shortcuts` | Launcher shortcuts | `registerShortcuts`, `onShortcut` |
| `services/updates` | Latest release check | `checkForUpdate` |
| `services/haptics` | Vibration on log | `tick` |
| `services/calendar` | Permission, weekly events, coming events | `addWeeklyEvent`, `removeEvent`, `upcomingEvents` |
| `services/files` | Folder and file pickers, writing a new file | `pickFolder`, `pickTextFile`, `createTextFile` |
| `features/ideas/share-in` | Text and links shared from other apps, through `expo-share-intent` | `ShareIn` |
| `features/` | Screen logic | Components and hooks |

UI never queries the database or calls the network directly.

## Internal communication

| Path | Kind | Error and retry rule |
| --- | --- | --- |
| Features to data | Sync calls (expo-sqlite sync API) | Show an error with Retry; never drop typed text |
| Data change to UI | Data version counter that reruns queries | None needed |
| Data change to notifications | `reschedule()` after log, delete, setting change and app open | Log the error; a Settings banner comes with that screen |
| App to AI | HTTPS `POST {baseUrl}/chat/completions` | 60 second timeout (30 for the connection test), one retry on network error or 5xx, none on 4xx. Preset hosts get thinking turned off |
| App to GitHub | HTTPS `GET https://api.github.com/repos/khanblair/nudge/releases/latest` | Daily at most; failures are silent |

## Key flows

1. **Log a post:** one tap on a platform saves a row with the current time, refreshes queries, reschedules and shows a toast with Undo and "Add link or note". A past day in the Home week strip adds a post for that day. Failure: a banner on Home says it was not saved and offers Retry, which keeps the time of the first tap. The log sheet shows the same error and keeps typed text.
2. **Use an idea:** save `pending_post`, copy text, open the platform. On return or next launch ask "Posted?". Yes runs flow 1 with the time the app was left; No clears the pending row. Undo or delete makes the idea available again. If the app cannot be opened, open the website; the text is already copied.
3. **Plan nudges:** posts are only logged in the app, so future state is known at each recalculation. Schedule dated nudges for the next 30 days under fixed ids, then cancel any not in the new plan: a reminder for each day, a follow-up only on days a platform would be behind if nothing more is logged, and a summary each Sunday. Days in later weeks start from zero posts. Summary text is as of the last recalculation. Permission missing: show a banner, schedule nothing.
4. **Refill ideas:** on app open, if a key and network exist, request a batch for each platform below 2 unused AI ideas, at most once per day each, marked just before its own request; a request that never left does not count. A bad reply skips that platform; other errors stop the run. Validate, store, show. Failure: keep what exists and show the error on the Ideas screen.

5. **Reminder button:** every button opens the app, so nothing runs while it is closed. Posted runs flow 1; the tap is noted first, so a redelivered tap logs nothing. Snooze saves `snooze_until` and the platform, then recalculates (flow 3 includes the snoozed nudge).
6. **Share in:** Android passes text or a link; the idea form opens prefilled; Save stores it with source `shared`.
7. **Update check:** compare the release tag with the installed version; if newer, offer to open the release page.

8. **Back up:** a data change, app open or leaving the app reads every table, and if the content changed checks that it reads back, writes a new file and removes the previous automatic one. A failure is shown in Settings until a write succeeds.
9. **Import:** pick a file, check size, version and every value, confirm, save a copy of the current data to the folder if one is chosen (stop if that fails), replace all tables in one transaction, reload appearance and reschedule.

10. **Event ideas:** read the next 14 days, leave out blank titles, repeats and Nudge's own slots, send the picked titles, show one idea per event. An idea is stored only when saved, used or improved; event titles are never stored.

## State machines

| Object | States | Events and side effects |
| --- | --- | --- |
| Idea | queued, saved, used | Save: queued to saved. Confirm posted: `used_at` set, queued to used; a saved idea stays saved. Delete of its post: available again. Delete: removed |
| Pending post | none, waiting | Use: waiting. Yes: log post. No or 24 hours: none |
| Post | logged, deleted | Delete shows Undo for 5 seconds, then the row is removed |
| Week | running, passed, missed | Passed as soon as the rule is met; missed when the week ends without it |

## Data model

| Table | Key fields | Rules |
| --- | --- | --- |
| `platforms` | id, enabled, target, sort_order | Six rows, seeded |
| `niches` | id, name | Free text |
| `settings` | key, value | Typed in code; no secrets |
| `posts` | id, platform_id, posted_at, local_date, link, note, idea_id, created_at | Index on (platform_id, local_date) |
| `ideas` | id, template_id (pack ideas), niche, platform_id (empty for shared ideas), source (ai, own, pack, shared), status, hook, format, caption, hashtags, effort, created_at, used_at | Index on (platform_id, status) |
| `week_targets` | week_start, platform_id, target | Primary key (week_start, platform_id). Past rows never change |
| `pending_post` | idea_id, platform_id, opened_at | At most one row |
| `drafts` | key, text, updated_at | One row per input; removed on save |
| `slots` | id, platform_id, weekday, time, event_id | Phone only; not in a backup |

Appearance keys in `settings`: `palette`, `mode`, `text_size`, `density`, `button_size`, `corners`, `app_font`, `title_font`, `high_contrast`, `home_order`. Other keys include `haptics`, `update_check`, `snooze_until`, `snooze_platform`, `reminder_on`, `followup_on`, `summary_on`, `handled_response`, `streak_rule`, `week_rules`, `goals`, `styles`, `ai_provider`, `ai_url_*`, `ai_model_*`, `ai_batch`, `ai_key_saved_*`, `refill_*` and `update_*`.

`week_rules` holds each change of the first day with the date it starts and the week it joins, so past `week_start` keys never move. With no changes, weeks start on Monday. The theme hook turns them into values; components never read them.

`posted_at` is UTC ISO 8601. `local_date` and `week_start` are the phone's local date. Missing `week_targets` rows for past weeks are filled on app open with the targets then in force; targets can only change in the app, so this is exact. Schema version lives in SQLite `user_version`. Migrations live in `data/db.ts`.

## API

Nudge serves no API, routes, webhooks or events: not applicable, there is no server. Shared types live once in `src/domain/types.ts`. The one outgoing call sends `model` and `messages` to the chat completions endpoint and expects a JSON array of ideas in the reply text, checked with a zod schema.

| Preset | Base URL |
| --- | --- |
| DeepSeek | `https://api.deepseek.com` |
| OpenRouter | `https://openrouter.ai/api/v1` |

Model names are settings. Pick defaults from the provider's current model list at build time (T4.4).

## Files on disk

| Path | Contents | Writer | Backup |
| --- | --- | --- | --- |
| App documents, `nudge.db` | All tables | `data/` | None in v1 |
| Secure storage | AI key per provider | `services/secrets` | Never |
| App bundle, `idea-pack.json` | Templates | Build | In the repository |
| Chosen folder | `nudge-backup-*.json` | Backup | Is the backup |

## Security model

Owned by [security.md](security.md).

## Performance budgets (proposed)

| Path | Metric | Budget | Measured by |
| --- | --- | --- | --- |
| Cold start to Home | Time | under 2.5 s | Stopwatch on the phone, release build |
| Log a post | Tap to updated count | under 300 ms | Screen recording |
| Recalculate nudges | Time | under 500 ms | Timing log in dev |
| Calendar month change | Time | under 200 ms | Screen recording |
| Install size | APK | under 60 MB | EAS artifact |

## Key decisions and trade-offs

| Decision | Options | Choice | Given up |
| --- | --- | --- | --- |
| Storage | Key-value, SQLite, cloud | SQLite | Sync between devices |
| Database layer | ORM, plain SQL | Plain SQL in repositories | Generated types |
| State | Store library, hooks | React hooks and context | Shared cache tools |
| Nudges | Push server, repeating local, dated local | Dated local, 30 days | Nudges stop after 30 days without opening the app |
| Alarm timing | Approximate, exact | Exact | A permission that Play restricts, if ever published |
| AI access | Own proxy, direct from phone | Direct | Key lives on the device |
| Progress | Daily streak, weekly | Weekly | Daily pressure |
| Look | Material, iOS style | iOS style on Android | Platform familiarity; more own components |

## Automated quality checks

| Check | Runs | Fails the build when |
| --- | --- | --- |
| Lint and code smell limits | CI, each push and pull request | Any error |
| Type check | CI | Any error |
| Tests with coverage | CI | A test fails or `domain/` is under 90% lines |
| Slop check script (skips the word-list tables) | CI | A listed word, emoji or em-dash character appears in copy or docs |
| Secret scan | CI | A secret is found |
| Dependency audit | CI | A high or critical advisory |

Setup tasks are T0.4 to T0.8 in [build-plan.md](build-plan.md).
