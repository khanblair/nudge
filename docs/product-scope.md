# Nudge: product scope

## Problem

The owner misses posting days because there is no idea what to post. Current weekly output was not given.

## Solution

Nudge puts an idea next to every reminder, makes logging a one-tap action and shows how far the week is from target.

## Who it is for

One persona: a developer who posts to grow followers and a personal brand, in an educational, funny, honest, casual or inspirational style, from an Android phone.

## Principles and concepts

Principles: idea first; nothing hardcoded; works without network or key; data stays on the phone apart from AI requests and the update check; one missed day is not failure.

Core concepts, used with the same names in code and UI: platform, post, target, streak, behind, idea, nudge. Meanings are in [project-overview.md](project-overview.md).

## Features

Rules used by several features:

- A week starts Monday (setting). Day number `d` runs 1 to 7.
- A platform is **behind** when `logged < floor(target * d / 7)`. With target 2 the first possible day is Thursday; with target 3 it is Wednesday; with target 7 it is Monday.
- **Furthest behind** means the largest `target - logged`, then the longest time since the last post, then list order.

### F1. Intro and setup
- What: first launch shows a splash and four skippable slides (frames I.0 to I.4), then asks for platforms, at least one niche, targets and reminder times.
- How: the slides stop moving under Reduce motion. Four steps, each editable later. Every platform starts enabled with target 2. Then notification permissions.
- Why: nothing is hardcoded.
- Checks: acceptance: a second launch skips intro and setup. Smell: one component per step. Slop: each slide says one concrete thing.
- Phase 1. Status: built, on the emulator only.

### F2. Log a post
- What: one tap per platform; optional link and note; add a forgotten post; delete with undo.
- How: one tap on a platform logs it with the current time. The toast offers Undo and "Add link or note". The log sheet handles details and past dates; its note stops at the platform's post length (`domain/limits.ts`). Counts original posts, also the same content on each platform. Not replies, reposts, quotes or stories.
- Why: the data behind every number.
- Checks: acceptance: 1 tap from Home logs; a past date changes that week. Smell: one `logPost` path for all callers. Slop: confirmation text is under 5 words.
- Phase 2. Status: built, on the emulator only. A past post opens from a past day in the week strip.

### F3. Home countdowns
- What: per platform posts left this week, days left in the week and month (today included), posts this week and month, streak, and one idea card for the suggested platform (furthest behind, or longest since last post when all targets are met).
- How: computed from posts and this week's targets.
- Why: shows what to do today.
- Checks: acceptance: unit tests at week and month edges. Smell: no date maths in components. Slop: numbers, not cheerleading.
- Phase 2. Status: built, on the emulator only.

### F4. Streak
- What: weeks in a row that pass the chosen rule.
- How: default rule: `sum(min(logged, target)) / sum(target) >= 0.8`. Extra posts on one platform do not cover another. Other rules: every target met, or one streak per platform. The current week counts as soon as it passes. A week with all targets 0 is skipped. Switching the rule recalculates all past weeks against their saved targets.
- Why: success is measured by week.
- Checks: acceptance: table tests for all three rules. Smell: one function, rule passed in. Slop: no shaming copy.
- Phase 2. Status: built; all three rules, chosen in Settings.

### F5. Calendar and Stats
- What: a month view and counts with history (date, time, platform, link, note).
- How: a day is green with a tick if it has a post, red with a cross if it is past, on or after the install date and has none, and plain grey otherwise.
- Why: makes gaps visible.
- Checks: acceptance: no red day before install. Smell: history list is virtualised. Slop: no decorative charts.
- Phase 2. Status: built, on the emulator only.

### F6. Nudges
- What: daily reminder (09:00), follow-up (19:00), Sunday summary (20:00). Each has a time and an on/off switch.
- How: the reminder names the platform furthest behind and an idea. When every target is met it says the week is done and suggests saving an idea. The follow-up is sent only if a platform is behind. See flow 3 in [architecture.md](architecture.md).
- Why: forgetting and drifting.
- Checks: acceptance: arrives on the phone at the set time; follow-up disappears once on pace. Smell: planner is a pure function. Slop: one sentence, names the platform and the number.
- Phase 3. Status: built, on the emulator only.

### F7. Ideas
- What: AI ideas, your own saved ideas and a shipped pack. Each card: hook, format, caption, hashtags, effort (quick or long).
- How: AI batches of 5 per platform are saved on the phone and refilled when fewer than 2 are unused, at most once per platform per day. The pack has about 10 templates per platform with a topic slot filled from your niches. Each template is used once per niche; when none are left, the least recently used ones return. A Get ideas button asks for a batch by hand. Without key or network, pack and saved ideas still work.
- Why: the main reason for missed days.
- Checks: acceptance: airplane mode still shows ideas; bad AI output is rejected. Smell: one card component for all sources. Slop: AI and pack text is checked against the word list in the overview; no invented facts about the owner.
- Phase 4. Status: built; AI batches are untested with a real key.

### F8. Use an idea
- What: copy the text, open the platform, and on return ask "Posted?".
- How: the pending idea is saved before leaving the app, so the question survives Android closing it. Yes logs the post and marks the idea used. The question expires after 24 hours.
- Why: joins idea and logging.
- Checks: acceptance: force-close after Use, reopen, question appears. Smell: platform links live in one file. Slop: the question is one word plus the platform.
- Phase 4. Status: built, on the emulator only; platform links are not tested on the phone.

### F9. One idea for all platforms
- What: type a thought, get one card per enabled platform.
- How: one AI request; needs key and network.
- Why: one thought becomes several posts.
- Checks: acceptance: cards only for enabled platforms. Smell: reuses the AI client and schema. Slop: each card must differ in form, not only length.
- Phase 4. Status: built; untested with a real key.

### F10. Settings
- What: platforms (on/off, targets, order), niches, goals, style, language (English), week start, three times and switches, streak rule, theme (phone, light, dark), AI provider, URL, model, key and batch size.
- How: saved at once. A target change applies to the current week; past weeks keep theirs. A week-start change takes effect at the next such day, and the running week is cut or extended to meet it.
- Why: nothing is hardcoded.
- Checks: acceptance: each setting changes behaviour without a restart. Smell: typed settings in one module. Slop: labels state the effect.
- Phase 1. Status: built. The week-start change stretches or cuts the running week.

### F11. Appearance
- What: ten colour palettes, light, dark or follow the phone, app font, title font, text size (from Extra small), spacing, button size, corners, high contrast, and which block Home shows first (idea or behind pace).
- How: a section in Settings with a live preview; changes apply at once and are saved. Values are in [ui-tokens.md](ui-tokens.md). Reset returns all to defaults. Reduce motion follows the phone.
- Why: the user chooses how the app looks and reads.
- Checks: acceptance: each option survives a restart; extra large at 360 dp clips nothing; all palettes pass the contrast test. Smell: no component reads a setting directly, only the theme. Slop: option names say what changes.
- Phase 1. Status: built. Lucide icons do not yet follow the text size.

### F12. Reminder buttons and snooze (Phase 3, built; closed app untested)
- What: the reminder has Posted, Snooze 1 h and More. More offers: in 1 hour, this evening, tomorrow morning.
- How: Posted opens Nudge and logs the named platform, with Undo. "This evening" uses the follow-up time and "tomorrow morning" the reminder time; a passed choice is hidden. A snooze is saved, so recalculating the schedule keeps it. The follow-up has no Posted button when several platforms are behind; the summary has no buttons.
- Why: acting takes one tap.
- Checks: acceptance: works with the app closed; a snooze survives a log. Smell: snooze times are a pure function. Slop: button labels are verbs or times.

### F13. Test AI connection (Phase 4, built; untested with a real key)
- What: a button beside the AI settings.
- How: sends one tiny request and shows success with the response time, or the cause of failure.
- Why: a wrong key shows up before you need an idea.
- Checks: acceptance: wrong key, wrong URL and no network give different messages. Smell: uses the normal AI client. Slop: cause and fix only.

### F14. Fill-in templates and draft autosave (Phase 4, built)
- What: ideas can hold blanks such as `I learned {what} from {project}`; unfinished text is kept.
- How: Use asks for each blank; the niche fills the topic by itself. Idea, note and rewrite text is saved while typing and cleared on save.
- Why: a half-formed idea is quicker to finish than a blank page.
- Checks: acceptance: force-close and reopen keeps the text. Smell: one blank parser. Slop: blanks ask for one plain thing.

### F15. Share into Nudge (Phase 4, built; tried on the emulator with the app open)
- What: share text or a link from any app to Nudge and it becomes a saved idea.
- How: Android share menu, then an idea form with an optional platform. No images.
- Why: ideas are captured when seen.
- Checks: acceptance: works with the app closed and open. Smell: same save path as own ideas. Slop: no confirmation screen beyond the form.

### F16. Icon shortcuts (Phase 3, built; opening untested)
- What: long-press the app icon for "Log a post" and "Get an idea".
- How: they open the platform chooser or the Ideas screen.
- Why: fewer taps.
- Checks: acceptance: both work from a closed app. Smell: routes defined once. Slop: two entries only.

### F17. Improve with AI and undo (Phase 4, built; untested with a real key)
- What: "Improve" rewrites an idea or your draft.
- How: one AI request; Undo restores the exact earlier text. Needs key and network.
- Why: your idea, better worded.
- Checks: acceptance: undo returns byte-identical text; failure leaves text unchanged. Smell: reuses the AI client. Slop: no invented facts.

### F18. Update check (Phase 4, built; no release exists yet)
- What: tells you a newer APK is out.
- How: once a day and from a button, reads the latest GitHub release and opens its page. It never downloads or installs by itself. Can be turned off.
- Why: a sideloaded app has no store to update it.
- Checks: acceptance: offline is silent; newer version is offered. Smell: one version comparison. Slop: shows both version numbers.

### F19. Search and haptics (Phase 2 and 4, built)
- What: search ideas and history; a short vibration on log.
- How: every typed word must match; haptics have a switch.
- Why: find old ideas fast and feel that a log worked.
- Checks: acceptance: multi-word search; switch off means no vibration. Smell: one match function. Slop: no sound or confetti.

### F20. Backup (Phase 6, built for 1.1.0; not tried on a device)
- What: automatic backup to a chosen folder, export now, import. Frames 11.1 to 11.5.
- How: one JSON file of every table. The automatic file is written a few seconds after a change, on open and on leaving; each write is a new file and only the previous one this install wrote is removed. Import is confirmed first, saves a copy of the current data to the folder if there is one, replaces everything in one transaction and keeps the AI key, AI address, folder and other phone-only settings.
- Why: history survives a lost phone.
- Checks: acceptance: export then import restores counts; the key is absent from the file; a bad file changes nothing. Smell: parsing is pure. Slop: a failure says what happened to your data.

### F21. Phone calendar (Phase 7, built for 1.2.0; not tried on a device)
- What: weekly posting slots as calendar events, and ideas from events you pick. Frames 11.6 to 11.10.
- How: turn it on in Settings and add or remove slots; turning it off keeps the events. Pick up to 5 events of the next 14 days from Ideas; only their titles go to the AI, one idea each.
- Why: posting fits the week you already have.
- Checks: acceptance: a slot appears weekly in the phone calendar; no date, place or description reaches the prompt. Smell: event choice is pure. Slop: each card says which event it came from.

## Integrations

| System | Purpose | Direction | Auth | On failure |
| --- | --- | --- | --- | --- |
| DeepSeek or OpenRouter | Generate ideas | Out and back | Your API key | Show the error, use pack and saved ideas |
| GitHub releases | Update check | Out and back | None | Stay silent, try next day |
| Social apps | Open to post | Out only | None | Open the website instead |
| Android notifications | Nudges | Out only | Permission | Banner in the app explains |
| Android calendar | Slots and events | Both | Permission | Feature stays off |

## Out of scope

| Item | Reason | Revisit |
| --- | --- | --- |
| Publishing or scheduling posts | Nudge coaches, it does not post | Not planned |
| Platform APIs to count posts | Hand logging is enough for one user | If logging is often skipped |
| Login, server, cloud sync, paywall | One user, one phone | If others start using it |
| iOS | The phone in use is Android | If the phone changes |

## Roadmap beyond v1

Ideas learned from what you post most. An idea, not a commitment; it has no design yet.

## Risks

| Risk | Likelihood | Impact | Mitigation | Owner |
| --- | --- | --- | --- | --- |
| Android delays or drops reminders | Medium | High | Exact alarm permission, test on the phone with battery saver | Blair |
| AI ideas feel generic | Medium | Medium | Niches, style, own ideas | Blair |
| Logging by hand is skipped | Medium | High | "Posted?" prompt, backfill | Blair |
| History lost with the phone before backup is turned on | Low | Medium | Backup is off until you choose a folder | Blair |
| Building replaces posting | Medium | High | Freeze v1 scope | Blair |

## Open questions

Go-ahead (O1), repo license (O2), AI models (O3), platform links (O4), backup folder access (O5). Status is kept in [progress-tracker.md](progress-tracker.md).

## Benchmarks

| Reference | What it shows | Numbers | Our target (default, not confirmed) |
| --- | --- | --- | --- |
| PostStreak (iOS) | Streaks, heatmap and reminders, per its store page on 27 December 2026; not tested | None collected | Add ideas per platform |
| Buffer | Schedules and publishes | Not a comparison | Stay out of publishing |
| Duolingo | Daily streak habit | None collected | Weekly streak, forgiving one missed day |

## Glossary

| Term | Meaning |
| --- | --- |
| Backfill | Adding a post on an earlier date |
| Effort | Quick (about 2 minutes) or long (about 30 minutes) |
| Idea pack | Templates shipped inside the app |
| Niche | A topic you post about |
| Batch | Ideas fetched from the AI in one request |
| EAS | Expo's cloud build service. Other terms are in the overview |
