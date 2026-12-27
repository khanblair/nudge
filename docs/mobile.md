# Nudge: mobile

## What it is and why

Nudge is the main and only client: an Android app built with React Native and Expo. Cross-platform tooling was chosen by the owner and leaves iOS possible later. Data is local, so no backend is needed.

## How it differs from the web version

Not applicable: there is no web version.

## Install, connecting and pairing

Install the APK from the EAS build link and allow installs from that source once. Connecting and pairing: not applicable, there is no backend or account. The only sign-in is the AI key, typed in Settings, with no expiry set by Nudge.

## Offline behavior

| Data | Offline read | Offline write | Sync on reconnect |
| --- | --- | --- | --- |
| Posts, settings, targets | Yes | Yes | Nothing to sync |
| Saved and pack ideas | Yes | Yes | None |
| Cached AI ideas | Yes | Use and save | None |
| New AI ideas | No | Typed text is kept | Refill on next open |

## Native features

| Feature | API | Asked | If denied |
| --- | --- | --- | --- |
| Notifications | expo-notifications | End of setup | Banner with a settings link |
| Exact alarm | `USE_EXACT_ALARM` (13+), `SCHEDULE_EXACT_ALARM` (12) | Declared; Android 12 may need a system setting | Approximate times |
| Clipboard | expo-clipboard | Never | None |
| Reminder buttons | expo-notifications categories | With notifications | Tap the notification instead |
| Share into Nudge | expo-share-intent | Never | Type the idea |
| Icon shortcuts | expo-quick-actions | Never | Open the app |
| Haptics | expo-haptics | Never | Switch in Settings |
| Open apps and sites | expo-linking | Never | Website, or copy only |
| Calendar (later) | expo-calendar | When turned on | Feature off |
| Files (later) | expo-file-system | When a folder is picked | No automatic backup |

Camera, location, contacts and microphone are not used.

## Notifications

| Trigger | Content | Opens | Can turn off |
| --- | --- | --- | --- |
| Daily, 09:00 | Platform furthest behind, count, idea ready, or "Week done" | Ideas for that platform | Yes |
| 19:00, only if behind | What is left | Home | Yes |
| Sunday, 20:00 | Posts against targets, best platform | Stats | Yes |

## Screens and gestures

Setup, Home, Calendar, Stats, Ideas, Settings. Android back closes sheets first. Swiping the calendar changes month and has arrow buttons too.

## Design rules

The app follows the iOS look in [ui-rules.md](ui-rules.md) while keeping Android system behaviour. Use JavaScript tabs, not native tabs, which would draw Material.

Values from [ui-tokens.md](ui-tokens.md). Respect safe areas. Main actions in the lower half. Touch targets at least 48 dp.

## Security

No app lock (the phone lock applies), key in secure storage, Auto Backup off. Root detection and certificate pinning: not planned. Device removal: uninstalling deletes local data; if the phone is lost, revoke the AI key at the provider and use Android's remote erase. Detail: [security.md](security.md).

## Budgets

Speed and size budgets are in [architecture.md](architecture.md). Memory: under 250 MB in use. Battery: no background work of our own. Data: only AI requests.

## Support

Minimum Android 7 (SDK 58). Tested on the owner's phone only. No push provider, over-the-air updates or crash reporting in v1.

## Code structure, development, release, tasks

See [project-structure.md](project-structure.md), [development.md](development.md) and [build-plan.md](build-plan.md) (phases 0 to 7).

## Open questions

Kept in [progress-tracker.md](progress-tracker.md): O3 (AI models), O4 (link behaviour), O5 (folder access).
