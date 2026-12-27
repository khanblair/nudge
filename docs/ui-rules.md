# Nudge: UI rules

## Core rules

- One primary action per view.
- Phone first. No sideways scrolling at 360 dp.
- Use tokens and registry components before anything new.
- Every view has loading, empty, error and success states.
- Every control works by touch and by screen reader.
- Simple English, soft borders, at most two shadow levels, no emoji, no em-dash character.

## iOS look and feel

| Do | Don't |
| --- | --- |
| Large title that shrinks into the bar on scroll | Material top app bar |
| Grouped inset lists with inset hairlines and chevrons | Full-width Material lists |
| Translucent, blurred tab and title bars (the tab bar is solid until blur is added) | Elevated solid bars |
| Segmented controls, round-knob switches, wheel pickers | Material tabs, switches, clock dialog |
| Sheets with a grabber; action sheets; centred alerts | Floating action button, snackbar with shadow |
| Press dims the row; springs on movement; light haptics | Ripple |

Stays Android, because the system draws it: status bar, notifications, permission prompts, share menu, icon shortcuts and the back gesture, which must always work.

Tone: short, calm and plain, with no exclamation marks.

## UX benchmark

Judge against Nielsen's ten usability rules and the 1-tap logging goal.

## Layout

Single column, bottom tabs: Home, Calendar, Stats, Ideas, Settings. Large title at top left. Main action within thumb reach. Sheets rise from the bottom.

## Rules per view

| View | Purpose | Primary action | Order | Empty and error |
| --- | --- | --- | --- | --- |
| Setup | First values | Next | Platforms, niches, targets, times | Next disabled with a reason |
| Home | What to do today | Log a post | Days left, week strip, streak, idea card for the suggested platform, platforms furthest behind first | All met: "Week done" |
| Calendar | See gaps | Tap a day to add | Month, then that day's posts | No posts yet, "Add one" |
| Stats | Totals | Switch week or month | Streak, per platform bars, history | "Log a post to see counts" |
| Ideas | Get something to post | Use | Platform filter, AI, Saved, Pack | No key: show pack and a link to Settings |
| Settings | Change behaviour and look | None | Platforms, content, nudges, appearance, AI | Field error under the field |

The Home order setting can put "Behind pace" above the idea card. Appearance options are shown as labelled choices with a selected mark, never colour swatches alone, with a preview on the same screen.

## Key element anatomy

| Element | Parts | Tokens | Optional |
| --- | --- | --- | --- |
| Platform row | Name, count "1 of 2", days note, log button | `surface`, `line`, `body` | Behind icon in `warning` |
| Idea card | Hook, format, effort, caption, hashtags, Use | `surface`, `radius.md`, `heading` | Save, Another |
| Week strip | Seven marks with day letters | `success`, `danger`, `control` | Today outline |
| Log sheet (details and past dates) | Platform, date, link, note, Save | `radius.lg`, elevation 1 | Link, note |

## Interactions

| Action | Behavior | Feedback |
| --- | --- | --- |
| Log | One tap saves at once | Count updates; toast "Logged" with Undo and "Add link or note" |
| Delete post or idea | Remove at once | Toast with Undo, 5 seconds |
| Replace data on import (later) | Confirm dialog naming what is lost | Result message |
| Remove AI key | Confirm dialog | "Key removed" |
| Use idea | Copy, open app | "Copied", then "Posted?" on return |
| Improve | Rewrite in place | Progress, then toast with Undo |
| Snooze | Pick a time | "Snoozed until 19:00" |
| Search | Filter as you type | Count, or "No match" |
| Haptic | One light tick on log | Off switch in Settings |

Swipes are optional shortcuts; each has a visible button.

## Feedback states

| State | Look | Copy pattern |
| --- | --- | --- |
| Loading | Placeholder rows, not a full-screen spinner | None, or "Getting ideas" |
| Empty | Short text and one button | "No saved ideas. Add one." |
| Error | `danger` icon, text, Retry | Cause, then fix: "Key rejected. Enter it again." |
| Success | Brief toast | "Saved" |

## Writing rules

Buttons start with a verb. Sentence case. Errors state cause and fix. Use glossary terms. No praise filler and no guilt. Notifications are one sentence with a number: "LinkedIn: 2 left, 3 days to go. An idea is ready."

## Accessibility

Contrast per [ui-tokens.md](ui-tokens.md). Every icon button has a label. Headings are marked as headings. Calendar days read as date plus state. Test with TalkBack and at 1.3 times font size.

## Performance and responsive layouts

Budgets are in [architecture.md](architecture.md). Lists scroll without stutter. Rows wrap, not clip, with large text. Above 600 dp the column is centred. Keyboard never covers the focused field.

## Do and don't

| Do | Don't |
| --- | --- |
| "2 left, 3 days to go" | "You're crushing it!" |
| A list sorted by need | Six equal tiles with icon circles |
| Tick or cross with colour | Green and red dots alone |
| Soft 1 px border | Shadow on every card |

## AI slop checklist (visuals and copy)

| Tell | Rule here |
| --- | --- |
| Gradient hero | Only the soft wash behind the intro art |
| Uniform card grid with icon circles | Use rows ordered by need |
| Emoji as icons | Lucide only |
| Stock illustrations | 3D art in the intro only; empty states are text and a button |
| Placeholder copy | No lorem or "Coming soon" in a release |
| Shadow on every card | Borders only |
| Thick or dark borders | 1 px `line` |
| Em-dash characters and jargon | Plain words |
| Breaks at 360 dp | Fix before done |

## Process note for agents

Use the `ui-craft` skill before building UI, its `adapt` pass for small screens and large text, and `critique` before calling a view done.
