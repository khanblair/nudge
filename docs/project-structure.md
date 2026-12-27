# Nudge: project structure

## Rules for keeping this true
- Update this file in the same change that adds, moves or deletes a file.
- Every listed file has a one-line purpose. Files not yet created carry `(planned)`.
- If this tree and the disk disagree, the disk wins.

## Repository root

```
docs/                     These documents
README.md                 Public summary and install note (planned)
app.json                  Expo config, permissions, allowBackup (planned)
eas.json                  Build profiles (planned)
package.json, bun.lock    Scripts and dependencies (planned)
tsconfig.json             TypeScript settings (planned)
eslint.config.js          Lint and code smell limits (planned)
jest.config.js            Test settings and coverage floor (planned)
.gitignore                Keeps private and generated files out
assets/                   Icon, splash, notification icon (planned)
scripts/check-slop.ts     Fails on slop words, emoji and em-dash characters (planned)
.github/workflows/ci.yml  Checks on push and pull request (planned)
```

Local only, listed in `.gitignore`: `design/` (mockups and design board) and `.alma-snapshots/` (editor file history).

## App source (all planned)

```
src/app/                       Screens (expo-router)
  _layout.tsx                  Providers, theme, setup redirect, posted prompt
  setup.tsx                    First-run steps
  (tabs)/_layout.tsx           Tab layout
  (tabs)/index.tsx             Home
  (tabs)/calendar.tsx          Month view
  (tabs)/stats.tsx             Counts and history
  (tabs)/ideas.tsx             Idea lists and rewrite
  (tabs)/settings.tsx          Settings
src/components/ui/             Shared primitives
  button.tsx                   Actions
  icon-button.tsx              Icon action
  text-field.tsx               Text input
  number-stepper.tsx           Targets
  time-field.tsx               Reminder times
  switch-row.tsx               On or off setting
  segmented-control.tsx        One of few
  chip.tsx                     Niches and filters
  palette-picker.tsx           Choose a palette
  card.tsx                     Grouped inset list
  wheel-picker.tsx             Time and date
  action-sheet.tsx             Short choice list
  swipe-row.tsx                Swipe to delete
  screen.tsx                   Safe areas, scroll, title
  tab-bar.tsx                  Five tabs
  sheet.tsx                    Bottom panel
  toast.tsx                    Result and undo
  confirm-dialog.tsx           Risky actions
  empty-state.tsx              Nothing yet
  error-notice.tsx             Cause and fix
  search-field.tsx             Search box
src/features/setup/
  setup-step.tsx               One setup page
src/features/logging/
  log-sheet.tsx                Details and backfill
  posted-prompt.tsx            "Posted?" question
  log-post.ts                  The one path that logs a post
  snooze-sheet.tsx             Snooze choices
src/features/progress/
  countdown-header.tsx         Days left
  week-strip.tsx               Seven day marks
  streak-badge.tsx             Streak count
  platform-row.tsx             Progress and log button
  month-grid.tsx               Month view
  day-cell.tsx                 One day
  stat-bar.tsx                 Platform count
  history-item.tsx             One post
src/features/ideas/
  idea-card.tsx                One idea
  idea-list.tsx                Cards by source
  idea-form.tsx                Own idea or rewrite input
  blanks-sheet.tsx             Fill template blanks
  pick-idea.ts                 Chooses the idea to show, fills pack templates
src/features/settings/
  provider-form.tsx            AI provider, URL, model, key
  permission-banner.tsx        Notifications off
  appearance-preview.tsx       Live sample of the theme
  connection-test.tsx          Test AI connection
  update-row.tsx               Version and update check
src/domain/
  types.ts                     Shared types
  week.ts                      Week and month dates, days left
  pace.ts                      Behind check, platform choice
  streak.ts                    Three streak rules
  plan.ts                      Builds the 30-day nudge plan
  snooze.ts                    Snooze times
  text.ts                      Search matching and template blanks
src/data/
  db.ts                        Opens the database, runs migrations
  migrations/001-initial.ts    First schema
  repos/posts.ts               Posts
  repos/ideas.ts               Ideas
  repos/platforms.ts           Platforms and targets
  repos/niches.ts              Niches
  repos/settings.ts            Typed settings
  repos/weeks.ts               Weekly target history
  repos/pending-post.ts        The pending "Posted?" question
  repos/drafts.ts              Autosaved text
src/services/
  ai/client.ts                 HTTPS request and retry
  ai/prompts.ts                Prompt text
  ai/schema.ts                 Reply validation
  ai/presets.ts                DeepSeek and OpenRouter URLs
  notifications.ts             Permissions, channel, scheduling
  secrets.ts                   API keys in secure storage
  platforms.ts                 Names, links, order of the six platforms
  share.ts                     Incoming shared text
  shortcuts.ts                 Icon shortcuts
  updates.ts                   Release check
  haptics.ts                   Vibration
  backup.ts                    Export, import, auto backup (Phase 6)
  calendar.ts                  Phone calendar (Phase 7)
src/content/idea-pack.json     Shipped templates
src/theme/tokens.ts            Spacing, type and radius scales
src/theme/palettes.ts          Ten palettes, light and dark
src/theme/use-theme.ts         Picks the theme from the setting
src/test/fixtures/             Test data
```

## Generated files
| Path | Made by | Committed | Note |
| --- | --- | --- | --- |
| `.expo/` | Expo CLI | No | Never edit |
| `android/` | `bunx expo prebuild`, or EAS | No | Never edit; change `app.json` |
| `coverage/` | Tests | No | Never edit |
| `bun.lock` | bun | Yes | Never edit by hand |

## Where tests go
Unit tests sit next to the code as `name.test.ts`. Fixtures go in `src/test/fixtures/`. There is no automated end-to-end suite in v1; the phone checklist is in [build-plan.md](build-plan.md).

## Naming rules
| Item | Rule | Example |
| --- | --- | --- |
| Files | kebab-case | `log-sheet.tsx` |
| Folders | lowercase | `features/ideas` |
| Components | PascalCase | `IdeaCard` |
| Functions | camelCase, verb first | `countBehind` |
| Tables and columns | snake_case | `week_targets` |

## Shared and special files
`src/domain/types.ts`, `src/theme/tokens.ts` and `src/services/platforms.ts` are imported widely. `app.json` is the config home. No env example file: the app reads no environment variables.
