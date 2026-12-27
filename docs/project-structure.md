# Nudge: project structure
## Rules for keeping this true
- Update this file in the same change that adds, moves or deletes a file.
- Every listed file has a one-line purpose. Files not yet created carry `(planned)`.
- If this tree and the disk disagree, the disk wins.
## Repository root
```
docs/                     These documents
README.md                 Public summary and install note (planned)
app.json                  Expo config, icons, splash, Auto Backup off
eas.json                  Build profiles (planned)
package.json, bun.lock    Scripts and dependencies
tsconfig.json             TypeScript settings
eslint.config.js          Lint (code smell limits planned)
.gitignore                Keeps private and generated files out
assets/art/               Intro artwork taken from the design board
assets/icon/              App, adaptive, monochrome, notification icons
scripts/check-slop.ts     Fails on slop words, emoji and em-dash characters (planned)
.github/workflows/ci.yml  Checks on push and pull request (planned)
```
Local only, listed in `.gitignore`: `design/` (design board) and `.alma-snapshots/` (editor file history).
## App source
```
src/app/                       Screens (expo-router)
  _layout.tsx                  Fonts, splash screen, stack
  setup.tsx                    First-run steps
  index.tsx                    Sends a new install to the intro; holds Home for now
  intro.tsx                    Splash, then the slides
  (tabs)/_layout.tsx           Tab layout (planned)
  (tabs)/index.tsx             Home (planned)
  (tabs)/calendar.tsx          Month view (planned)
  (tabs)/stats.tsx             Counts and history (planned)
  (tabs)/ideas.tsx             Idea lists and rewrite (planned)
  (tabs)/settings.tsx          Settings (planned)
src/components/ui/             Shared primitives
  switch.tsx                   Round-knob switch
  radial.tsx                   Glows, floor shadows, wash, rings
  mark.tsx                     Flat logo
  button.tsx                   Actions
  icon-button.tsx              Icon action (planned)
  text-field.tsx               Text input (planned)
  number-stepper.tsx           Targets
  time-field.tsx               Reminder times (planned)
  segmented-control.tsx        One of few (planned)
  chip.tsx                     Niches and filters
  palette-picker.tsx           Choose a palette (planned)
  card.tsx                     Grouped inset list
  wheel-picker.tsx             Time and date
  action-sheet.tsx             Short choice list (planned)
  swipe-row.tsx                Swipe to delete (planned)
  screen.tsx                   Safe areas, scroll, title (planned)
  tab-bar.tsx                  Five tabs (planned)
  sheet.tsx                    Bottom panel
  toast.tsx                    Result and undo (planned)
  confirm-dialog.tsx           Risky actions (planned)
  empty-state.tsx              Nothing yet (planned)
  error-notice.tsx             Cause and fix (planned)
  search-field.tsx             Search box (planned)
src/features/intro/
  splash.tsx, slide-pager.tsx  Splash and the swipeable slides
  slides.tsx                   Slide text and page layout
  reminders-art.tsx, ideas-art.tsx, streak-art.tsx, private-art.tsx  Slide art
  motion.ts, parts.tsx, art.ts  Keyframes, shared layers, image map
src/features/setup/
  setup-shell.tsx              Progress, title, footer
  platform-steps.tsx           Platforms and targets
  platform-row.tsx             Platform icon row
  niches-step.tsx              Niches
  times-step.tsx, time-sheet.tsx  Reminder times and picker
  permission-denied.tsx        Notifications are off
  use-finish-setup.ts          Save, then ask for notifications
src/features/logging/          All planned
  log-sheet.tsx, posted-prompt.tsx, snooze-sheet.tsx  Details, "Posted?", snooze (planned)
  log-post.ts                  The one path that logs a post (planned)
src/features/progress/         All planned
  countdown-header.tsx, week-strip.tsx, streak-badge.tsx  Home header (planned)
  platform-row.tsx             Progress and log button (planned)
  month-grid.tsx, day-cell.tsx  Month view and one day (planned)
  stat-bar.tsx, history-item.tsx  Platform count and one post (planned)
src/features/ideas/
  idea-card.tsx                One idea (planned)
  idea-list.tsx                Cards by source (planned)
  idea-form.tsx                Own idea or rewrite input (planned)
  blanks-sheet.tsx             Fill template blanks (planned)
  pick-idea.ts                 Chooses the idea to show, fills pack templates (planned)
src/features/settings/         All planned
  provider-form.tsx, connection-test.tsx  AI settings and test (planned)
  permission-banner.tsx        Notifications off (planned)
  appearance-preview.tsx       Live sample of the theme (planned)
  update-row.tsx               Version and update check (planned)
src/domain/
  setup.ts, setup.test.ts      Setup defaults and rules
  types.ts                     Shared types (planned)
  week.ts                      Week and month dates, days left (planned)
  pace.ts                      Behind check, platform choice (planned)
  streak.ts                    Three streak rules (planned)
  plan.ts                      Builds the 30-day nudge plan (planned)
  snooze.ts                    Snooze times (planned)
  text.ts                      Search matching and template blanks (planned)
src/data/
  db.ts                        Opens the database, runs migrations
  setup-repo.ts                Intro and setup values
  repos/posts.ts               Posts (planned)
  repos/ideas.ts               Ideas (planned)
  repos/platforms.ts           Platforms and targets (planned)
  repos/niches.ts              Niches (planned)
  repos/settings.ts            Typed settings (planned)
  repos/weeks.ts               Weekly target history (planned)
  repos/pending-post.ts        The pending "Posted?" question (planned)
  repos/drafts.ts              Autosaved text (planned)
src/services/
  notifications.ts             Permission and channel; scheduling (planned)
  ai/client.ts                 HTTPS request and retry (planned)
  ai/prompts.ts                Prompt text (planned)
  ai/schema.ts                 Reply validation (planned)
  ai/presets.ts                DeepSeek and OpenRouter URLs (planned)
  secrets.ts                   API keys in secure storage (planned)
  platforms.ts                 Names, links, order of the six platforms (planned)
  share.ts                     Incoming shared text (planned)
  shortcuts.ts                 Icon shortcuts (planned)
  updates.ts                   Release check (planned)
  haptics.ts                   Vibration (planned)
  backup.ts                    Export, import, auto backup ((Phase 6, planned)
  calendar.ts                  Phone calendar ((Phase 7, planned)
src/content/idea-pack.json     Shipped templates (planned)
src/theme/tokens.ts            Paper orange colours, type, spacing, radius
src/theme/use-theme.ts         Follows the phone light or dark mode
src/theme/palettes.ts          Ten palettes (planned)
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
