# Nudge: UI registry

## How to read an entry

Columns: name, purpose, props, states, phase, status. Status is `planned`, `building`, `done` or `deprecated`.

## Where components live

Primitives in `src/components/ui/`, feature components in `src/features/<area>/`, tests next to the file. Icons come from `lucide-react-native`; there is no icon folder of our own.

## Primitives

| Name | Purpose | Props | States | Phase | Status |
| --- | --- | --- | --- | --- | --- |
| Button | Actions | label, variant, onPress | default, pressed, disabled, loading | 1 | planned |
| IconButton | Icon action | icon, label, onPress | default, pressed, disabled | 1 | planned |
| TextField | Text input | label, value, error, secure | default, focused, error, disabled | 1 | planned |
| NumberStepper | Targets | value, min, max | default, at limit | 1 | planned |
| TimeField | Reminder times | value, onChange | default, picking, disabled | 1 | planned |
| SwitchRow | On or off setting | label, value | on, off, disabled | 1 | planned |
| SegmentedControl | One of few | options, value | selected, disabled | 1 | planned |
| Chip | Niches, filters | label, selected | default, selected | 1 | planned |
| Card | Grouped inset list container | children | default, pressed | 1 | planned |
| WheelPicker | Time and date | value, onChange | resting, scrolling | 1 | planned |
| ActionSheet | Short choice list | actions | open, closed | 2 | planned |
| SwipeRow | Swipe to delete, with a button equivalent | children, onDelete | closed, open | 2 | planned |
| SearchField | Filter lists | value, onChange | empty, typing, no match | 2 | planned |
| PalettePicker | Choose one of ten palettes | value, onChange | selected, default | 1 | planned |
| AppearancePreview | Live sample of the theme | none | current theme | 1 | planned |

## Layout

| Name | Purpose | Props | States | Phase | Status |
| --- | --- | --- | --- | --- | --- |
| Screen | Safe areas, scroll, title | title, children | loading, ready | 1 | planned |
| TabBar | Five tabs | from router | active, inactive | 0 | planned |
| Sheet | Bottom panel | open, onClose | open, closed | 2 | planned |

## Data display

| Name | Purpose | Props | States | Phase | Status |
| --- | --- | --- | --- | --- | --- |
| CountdownHeader | Days left week and month | weekDays, monthDays | ready, last day | 2 | planned |
| WeekStrip | Seven day marks | days | posted, missed, today, upcoming | 2 | planned |
| StreakBadge | Streak count | weeks, passed | zero, running, passed this week | 2 | planned |
| PlatformRow | Progress and log | platform, logged, target | on pace, behind, met | 2 | planned |
| MonthGrid | Month view | month, days | loading, ready | 2 | planned |
| DayCell | One day | date, state | posted, missed, upcoming, before install | 2 | planned |
| StatBar | Platform count | label, value, target | empty, partial, met | 2 | planned |
| HistoryItem | One post | post | default, with link, with note | 2 | planned |

## Forms

| Name | Purpose | Props | States | Phase | Status |
| --- | --- | --- | --- | --- | --- |
| SetupStep | One setup page | title, children, canNext | ready, invalid | 1 | planned |
| LogSheet | Add details or backfill | platform, date, post | idle, saving, error | 2 | planned |
| IdeaForm | Own idea or rewrite input | platform, onSave | idle, saving, error | 4 | planned |
| ProviderForm | AI settings | provider | empty, saved, invalid URL | 4 | planned |

## Feedback

| Name | Purpose | Props | States | Phase | Status |
| --- | --- | --- | --- | --- | --- |
| Toast | Result, Undo, add details | message, actions | shown, hidden | 2 | planned |
| ConfirmDialog | Risky actions | title, body, confirm | open, working | 2 | planned |
| EmptyState | Nothing yet | text, action | default | 1 | planned |
| ErrorNotice | Cause and fix | message, onRetry | default, retrying | 1 | planned |
| PermissionBanner | Notifications off | onOpenSettings | shown, hidden | 3 | planned |

## Feature areas: ideas and logging

| Name | Purpose | Props | States | Phase | Status |
| --- | --- | --- | --- | --- | --- |
| IdeaCard | One idea | idea | default, saved, used, copying | 4 | planned |
| IdeaList | Cards by source | platform, source | loading, empty, ready, error | 4 | planned |
| PostedPrompt | "Posted?" | platform, idea | asking, saving | 4 | planned |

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
