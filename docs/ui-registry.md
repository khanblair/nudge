# Nudge: UI registry

## How to read an entry

Columns: name, purpose, props, states, phase, status. Status is `planned`, `building`, `done` or `deprecated`.

## Where components live

Primitives in `src/components/ui/`, feature components in `src/features/<area>/`, tests next to the file. Icons come from `lucide-react-native`; there is no icon folder of our own.

## Primitives

| Name | Purpose | Props | States | Phase | Status |
| --- | --- | --- | --- | --- | --- |
| Button | Actions | label, variant, danger, onPress | default, pressed, disabled | 1 | done |
| IconButton | Icon action | icon, label, onPress | default, pressed, disabled | 1 | planned |
| TextField | Text input, `features/logging/field` | label, count, TextInput props | default, focused | 2 | building |
| NumberStepper | Targets | value, min, max | default, at limit | 1 | done |
| TimeField | Reminder times | value, onChange | default, picking, disabled | 1 | planned |
| SwitchRow | On or off setting | label, value | on, off, disabled | 1 | building |
| SegmentedControl | One of few | options, value | selected, disabled | 1 | done |
| Chip | Niches, filters | label, selected | default, selected | 1 | done |
| Card | Grouped inset list container | children, inset | default | 1 | done |
| WheelPicker | Time and date | items, index, onChange, loop, width | resting, scrolling | 1 | done |
| PlatformIcon | Platform logo | id, color, size | default | 2 | done |
| ActionSheet | Short choice list | title, actions, onPick, onCancel | open | 2 | done |
| SwipeRow | Swipe to delete, with a button equivalent | children, onDelete | closed, open | 2 | planned |
| SearchField | Filter lists | value, onChange | empty, typing, no match | 2 | done |
| PalettePicker | Choose one of ten palettes | value, onChange | selected, default | 1 | planned |
| AppearancePreview | Live sample of the theme | none | current theme | 1 | planned |

## Layout

| Name | Purpose | Props | States | Phase | Status |
| --- | --- | --- | --- | --- | --- |
| Screen | Safe areas, scroll, title | title, children | loading, ready | 1 | planned |
| TabBar | Five tabs, solid until blur is added | from router | active, inactive | 0 | done |
| Sheet | Bottom panel above the keyboard | title, onCancel | open | 2 | done |

## Data display

| Name | Purpose | Props | States | Phase | Status |
| --- | --- | --- | --- | --- | --- |
| CountdownHeader | Days left, in `SummaryCard` | data | ready, week done | 2 | done |
| WeekStrip | Seven day marks, past days open a past post | days, onPickPast | posted, missed, today, open | 2 | done |
| StreakBadge | Streak line, in `SummaryCard` | data | zero, running, passed this week | 2 | done |
| PlatformRow | Progress and log, `PlatformList` | platforms, daysLeft, onLog | on pace, behind, met | 2 | done |
| MonthGrid | Month view, `MonthCard` | month, cells, selected, onSelect, onTurn | ready | 2 | done |
| DayCell | One day, in `MonthCard` | cell, selected | posted, missed, upcoming, plain, today | 2 | done |
| StatBar | Platform count, in `StatsCounts` | bar | empty, partial, met | 2 | done |
| HistoryItem | One post, `PostRow` | post, time, words, onPress, onDelete | with link, with note, searched | 2 | done |

## Forms

| Name | Purpose | Props | States | Phase | Status |
| --- | --- | --- | --- | --- | --- |
| SetupStep | One setup page | title, children, canNext | ready, invalid | 1 | done |
| LogSheet | Post details or a past post | target, platforms, onClose, onDelete | idle, error | 2 | done |
| IdeaForm | Own idea or rewrite input | platform, onSave | idle, saving, error | 4 | planned |
| ProviderForm | AI settings | provider | empty, saved, invalid URL | 4 | planned |

## Feedback

| Name | Purpose | Props | States | Phase | Status |
| --- | --- | --- | --- | --- | --- |
| Toast | Result, Undo, add details | message, icon, actions | shown, hidden | 2 | done |
| ConfirmDialog | Two choices | title, body, cancel, confirm | open | 2 | done |
| EmptyState | Nothing yet, `EmptyScreen` | title, text | default | 1 | building |
| ErrorNotice | Cause and fix, `Notice` | icon, tone, text, action | default | 1 | done |
| PermissionBanner | Notifications off, a `Notice` on Home | onAction | shown, hidden | 3 | done |

## Feature areas: ideas and logging

| Name | Purpose | Props | States | Phase | Status |
| --- | --- | --- | --- | --- | --- |
| IdeaCard | One idea | idea, saved, onUse, onSave, onAnother | default, saved | 4 | done |
| IdeaList | Cards by source | platform, source | loading, empty, ready, error | 4 | planned |
| PostedPrompt | "Posted?", a `ConfirmDialog` | platform, hook | asking | 4 | done |

## Feature areas: actions and settings

| Name | Purpose | Props | States | Phase | Status |
| --- | --- | --- | --- | --- | --- |
| SnoozeSheet | Pick a snooze time | platform, onPick | open, saving | 3 | planned |
| BlanksSheet | Fill template blanks | template, onDone | filling, ready | 4 | planned |
| ConnectionTest | Test the AI key | provider | idle, testing, ok, failed | 4 | planned |
| UpdateRow | Version and update check | current | idle, checking, newer, up to date | 4 | planned |

## Rules for changing entries

- Check this list before making a component; reuse or extend.
- Add or remove the entry in the same change as the component.
- A renamed or changed prop is breaking: update every use and log it in the tracker.
- Mark `deprecated` for one phase before deleting, and name the replacement.
