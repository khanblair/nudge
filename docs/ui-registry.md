# Nudge: UI registry

## How to read an entry

Columns: name, purpose, props, states, phase, status. Status is `planned`, `building`, `done` or `deprecated`.

## Where components live

Primitives in `src/components/ui/`, feature components in `src/features/<area>/`, tests next to the file. Icons come from `lucide-react-native`; there is no icon folder of our own.

## Primitives

| Name | Purpose | Props | States | Phase | Status |
| --- | --- | --- | --- | --- | --- |
| Button | Actions | label, variant, danger, onPress | default, pressed, disabled | 1 | done |
| IconButton | Icon action, in `ideas/idea-card` | icon, label, on, danger, onPress | default, on, danger | 1 | done |
| TextField | Text input, `features/logging/field` | label, count, TextInput props | default, focused | 2 | done |
| NumberStepper | Targets | value, min, max | default, at limit | 1 | done |
| TimeField | Reminder times, a pill that opens `TimeSheet` | value | default, picking | 1 | done |
| SwitchRow | On or off setting, `settings/rows` `Row` with `Switch` | title, trailing | on, off | 1 | done |
| SegmentedControl | One of few | options, value | selected, disabled | 1 | done |
| Chip | Niches (`RemovableChip`), filters and choices (`ChoiceChip`) | label, selected | default, selected | 1 | done |
| Card | Grouped inset list container | children, inset | default | 1 | done |
| WheelPicker | Time and date | items, index, onChange, loop, width | resting, scrolling | 1 | done |
| PlatformIcon | Platform logo | id, color, size | default | 2 | done |
| ActionSheet | Short choice list | title, actions, onPick, onCancel | open | 2 | done |
| SwipeRow | Swipe to delete, with a button equivalent | children, onDelete | closed, open | 2 | planned |
| SearchField | Filter lists | value, onChange | empty, typing, no match | 2 | done |
| PalettePicker | Choose one of ten palettes, `settings/palette` | from settings | selected | 1 | done |
| AppearancePreview | Live sample of the theme, `settings/preview` | none | current theme | 1 | done |

## Layout

| Name | Purpose | Props | States | Phase | Status |
| --- | --- | --- | --- | --- | --- |
| Screen | Settings pages, `SettingsScreen` | title, back, children | ready | 1 | done |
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
| IdeaForm | Own, shared or rewritten idea | draftKey, initial, onSave, withImprove, withPlatform | typing, restored, improving, failed | 4 | done |
| ProviderForm | AI settings, in `settings/ai` | provider | empty, saved, testing, failed, host changed | 4 | done |

## Feedback

| Name | Purpose | Props | States | Phase | Status |
| --- | --- | --- | --- | --- | --- |
| Toast | Result, Undo, add details | message, icon, actions | shown, hidden | 2 | done |
| ConfirmDialog | Two choices | title, body, cancel, confirm | open | 2 | done |
| EmptyState | Nothing yet, drawn by each screen | title, text | default | 1 | done |
| ErrorNotice | Cause and fix, `Notice` | icon, tone, text, action | default | 1 | done |
| PermissionBanner | Notifications off, a `Notice` on Home | onAction | shown, hidden | 3 | done |

## Feature areas: ideas and logging

| Name | Purpose | Props | States | Phase | Status |
| --- | --- | --- | --- | --- | --- |
| IdeaCard | One idea from any source | idea, note, onUse, onOpen, children | AI, saved, pack | 4 | done |
| IdeaList | Cards by source, `(tabs)/ideas` | tab, platform, query | empty, ready, no match | 4 | done |
| FillSheet | Fill the blanks before use | blanks, text, onDone | incomplete, ready | 4 | done |
| PostedPrompt | Asks "Posted?", one copy | none | hidden, asking | 4 | done |
| AiBanner | AI count, Get ideas and problems | data, platform | no key, busy, failed, ready | 4 | done |
| PlatformEditor | Order, target, on or off | platforms, onChange | resting, dragging | 1 | done |
| BackupScreen | Folder, export, import, `settings/backup` | none | off, on, failed, confirm replace | 6 | done |
| CalendarScreen | Switch and slots, `settings/calendar` | none | off, denied, on, failed | 7 | done |
| SlotSheet | Platform, day and time of a slot | platforms, busy, onAdd | ready, adding | 7 | done |
| EventPicker | Pick events and show their ideas, `events` | none | empty, no key, failed, results | 7 | done |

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
