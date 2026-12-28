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
eas.json                  Build profiles: development, preview, production
package.json, bun.lock    Scripts and dependencies
tsconfig.json             TypeScript settings
eslint.config.js          Lint (code smell limits planned)
.gitignore                Keeps private and generated files out
assets/art/               Intro artwork taken from the design board
assets/icon/              App, adaptive, monochrome, notification icons
plugins/with-abi-splits.js  One APK per ARM processor type, plus one with both
scripts/collect-apks.sh   Names a release's APKs and writes their checksums
scripts/check-slop.ts     Fails on slop words, emoji and em-dash characters (planned)
.github/workflows/ci.yml  Checks on push and pull request (planned)
.github/workflows/pages.yml  Publishes site/ to GitHub Pages from main
.github/workflows/release.yml  Builds and publishes the APK for a version tag
site/                     Public website: home, guide, download
  index.html, guide.html, 404.html  Pages; no build step
  assets/css, assets/js    One stylesheet; theme, tabs, palettes, latest release
  assets/img, assets/fonts Screens from the design board, art, icons, Inter and Bricolage
```
Local only, listed in `.gitignore`: `design/` (design board) and `.alma-snapshots/` (editor file history).
## App source
```
src/app/                       Screens (expo-router)
  _layout.tsx                  Fonts, splash screen, stack
  intro.tsx, setup.tsx         Splash and slides; first-run steps
  (tabs)/_layout.tsx           Sends a new install to the intro, then the five tabs
  (tabs)/index.tsx             Home
  (tabs)/calendar.tsx, stats.tsx  Month view; counts and history
  (tabs)/ideas.tsx             AI, saved and pack ideas
  (tabs)/settings/             Settings list and its pages, in a stack inside the tab
  idea.tsx, one-idea.tsx       Edit or new idea; one thought, a card per platform
  events.tsx                   Pick coming events, one idea for each
src/components/ui/             Shared primitives
  button.tsx, card.tsx, chip.tsx, switch.tsx  Actions, grouped list, niche chip, switch
  number-stepper.tsx, wheel-picker.tsx  Targets; time and date wheel
  sheet.tsx, action-sheet.tsx, confirm-dialog.tsx  Bottom panel, choice list, alert
  toast.tsx, notice.tsx        Result with undo; problem with its fix
  tab-bar.tsx, empty-screen.tsx  Five tabs; a titled page with no content (unused)
  platform-icon.tsx            Logo per platform
  segmented.tsx                One of a few choices
  mark.tsx, radial.tsx         Flat logo; glows and shadows
src/features/intro/
  splash.tsx, slide-pager.tsx  Splash and the swipeable slides
  slides.tsx                   Slide text and page layout
  reminders-art.tsx, ideas-art.tsx, streak-art.tsx, private-art.tsx  Slide art
  motion.ts, parts.tsx, art.ts  Keyframes, shared layers, image map
src/features/setup/
  setup-shell.tsx              Progress, title, footer
  platform-steps.tsx, platform-row.tsx  Platforms and targets
  niches-step.tsx              Niches
  times-step.tsx, time-sheet.tsx  Reminder times and picker
  permission-denied.tsx        Notifications are off
  use-finish-setup.ts          Save, then ask for notifications
src/features/logging/
  log-post.ts                  The one path that logs a post
  use-logging.ts               Toast, undo, retry and the open sheet
  log-sheet.tsx                Post details and past posts
  date-wheel.tsx, field.tsx, platform-chooser.tsx  Parts of the sheet
  log-overlay.tsx              Toast, sheet and failed-save notice for any tab
  post-row.tsx, chooser-platforms.ts  One logged post; this week's counts
src/features/progress/
  load-home.ts, use-home.ts    Home data; refresh on change, return and midnight
  summary-card.tsx, week-strip.tsx  Days left, week marks, streak
  platform-list.tsx            Progress and log button per platform
  week-data.ts, use-now.ts     Week counts and streak; the current time
src/features/ideas/
  idea-card.tsx, idea-form.tsx  One idea; write, save and improve
  use-idea.tsx, fill-sheet.tsx  Platform and blanks, copy, open the app
  posted-prompt.tsx, share-in.tsx  "Posted?"; text shared from another app
  ai-actions.ts, ai-banner.tsx  Refill, cards, improve, test; AI status
  load-ideas.ts, idea-text.ts  Lists and filters; headline and hashtags
src/features/reminders/
  reschedule.ts, use-reminders.ts  Build the plan and schedule it
  reminder-responses.tsx       Notification buttons, snooze sheet, icon shortcuts
src/features/calendar/
  month-card.tsx, legend.tsx, day-posts.tsx  Grid, key, the chosen day
src/features/stats/
  load-stats.ts, stats-header.tsx  Counts, streak and bars
  history-list.tsx, search-field.tsx  All posts by day, search
src/features/settings/
  screen.tsx, rows.tsx, save.ts  Page shell, rows, failed-write alert
  platform-editor.tsx, preview.tsx  Order and targets; live appearance sample
  update-check.ts, backup-actions.ts  Newer release; backup, export and import
src/features/phone-calendar/
  slot-sheet.tsx, use-calendar-access.ts  Add a slot; permission state
src/features/use-app-open.ts   Idea refill and update check on open
src/domain/
  setup.ts, week.ts, pace.ts, streak.ts, day.ts, ideas.ts  Pure rules
  limits.ts                    Post length per platform, counted the X way for X
  *.test.ts                    Each module's tests, beside it
  plan.ts, snooze.ts           Reminder plan and snooze times
  calendar.ts, search.ts       Month grid and marks; search and link names
  ai.ts, blanks.ts             Prompts, reply checks, errors; fill-in blanks
  backup.ts, slots.ts          Backup format and checks; slot times and events
  appearance.ts, preferences.ts, version.ts  Choices and their parsing
src/data/
  db.ts                        Opens the database, runs migrations
  changes.ts                   Data version counter for the UI
  setup-repo.ts, settings-repo.ts  Intro and setup values; key and value settings
  posts-repo.ts, progress-repo.ts, ideas-repo.ts  Posts, weekly targets, ideas
  reminders-repo.ts            Times, switches, snooze, handled taps
  ai-repo.ts, appearance-repo.ts, preferences-repo.ts  AI, look and posting settings
  drafts-repo.ts, updates-repo.ts, week-repo.ts  Unsaved text, releases, week start
  backup-repo.ts, backup-repo.test.ts  Read and replace every table; folder state
  slots-repo.ts                Posting slots and the calendar switch
src/services/
  notifications.ts             Permission, channel, buttons, scheduling
  notification-responses.ts    Taps on a reminder
  shortcuts.ts                 Long press on the app icon
  platforms.ts                 Link per platform, opening it
  haptics.ts                   Vibration on log
  ai.ts, secrets.ts, updates.ts  Chat request, key storage, latest release
  updates.test.ts              Version and release checks
  files.ts                     Folder and file pickers, new backup files
  calendar.ts                  Calendar permission, weekly events, coming events
src/content/idea-pack.json     48 shipped templates
src/theme/palettes.ts          Ten palettes
src/theme/tokens.ts            Type scale, spacing, fixed sizes
src/theme/colors.ts, fonts.ts, build-theme.ts  Theme from the chosen appearance
src/theme/appearance-store.ts, use-theme.ts  Choices; `useTheme` and `useStyles`
src/theme/palettes.test.ts     Contrast of every palette
```
## Generated files
| Path | Made by | Committed | Note |
| --- | --- | --- | --- |
| `.expo/` | Expo CLI | No | Never edit |
| `android/` | `bunx expo prebuild`, or EAS | No | Never edit; change `app.json` |
| `coverage/` | Tests | No | Never edit |
| `bun.lock` | bun | Yes | Never edit by hand |
## Where tests go
Unit tests sit next to the code as `name.test.ts`. Fixtures go in `src/test/fixtures/` when one is needed. There is no automated end-to-end suite in v1; the phone checklist is in [build-plan.md](build-plan.md).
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
