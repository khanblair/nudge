# Nudge: project overview

## What it is

Nudge is an Android app for one person. It suggests what to post, reminds you to post and records what you posted on six social platforms. It is the only client: there is no web version and no server.

## Goals and success criteria

| Goal | Criterion | By | Measured with |
| --- | --- | --- | --- |
| Post consistently | Weekly streak rule passed in 3 of 4 weeks | 24 January 2027 | Stats screen |
| Never be stuck for an idea | Home shows an idea, and Ideas holds at least one unused idea per enabled platform, also offline | 28 December 2026 | Airplane mode test |
| Logging is cheap | A post is logged in 1 tap on its platform from Home | 28 December 2026 | Count on the phone |
| Usable on time | v1 APK installed on the phone | 28 December 2026, evening | Installed app |

## Audience

- Primary: the owner, who wants to grow followers and a personal brand, and misses days for lack of an idea.
- Secondary: none. The repository is public, but the app is not supported for other users.

## Principles

1. Idea first: every reminder leads to something to post.
2. Nothing hardcoded: platforms, niches, targets, times and rules are settings.
3. Works without network or AI key.
4. Data stays on the phone. Only AI requests and the update check go out.
5. One missed day is not failure: progress is counted by week.

## Core concepts

| Term | Meaning |
| --- | --- |
| Platform | X, TikTok, YouTube, LinkedIn, Instagram or Facebook |
| Post | One original post on one platform, logged by hand |
| Target | Posts wanted per week on a platform |
| Streak | Weeks in a row that pass the streak rule |
| Behind | Fewer posts than the pace needed to finish the week |
| Idea | A suggestion with hook, format, caption, hashtags and effort |
| Nudge | A local notification from the app |

## v1 scope and features

| Feature | In one line |
| --- | --- |
| Intro and setup | Four slides, then platforms, niches, targets, times |
| Logging | One tap, link or note, backfill, undo, haptics |
| Home | Posts left, days left, streak, icon shortcuts |
| Calendar and Stats | Gaps, counts, history |
| Nudges | Reminder with Posted and Snooze, follow-up, summary |
| Ideas | Pack, own, AI, shared in, fill-ins, improve, search |
| Settings | Every rule editable, AI test, update check |
| Appearance | 10 palettes, 10 fonts, sizes, corners, contrast, Home order |

## Out of v1

| Item | Reason |
| --- | --- |
| Backup file, export and import | Not in 1.0; added in 1.1.0 |
| Phone calendar slots and event ideas | After v1, to meet the date |
| Publishing or scheduling posts | Nudge coaches, it does not post |
| Reading your accounts through platform APIs | Logging by hand is enough for one user |
| Login, server, cloud sync, paywall | One user, one phone |
| iOS | The phone in use is Android |

## Locked technical decisions

| Decision | Choice | Reason |
| --- | --- | --- |
| Platform | Android only | The phone in use |
| Framework | React Native with Expo SDK 58, TypeScript | Chosen by the owner |
| Package manager | bun | New project default |
| Storage | SQLite on the phone | Offline, queryable history |
| Secrets | Android secure storage | Keeps the AI key out of the database |
| AI | One OpenAI-compatible client, DeepSeek and OpenRouter presets | Owner's providers |
| Notifications | Local only, with exact alarm permission | No server, on-time reminders |
| Build | EAS cloud build, APK | Owner's choice |
| Appearance | iOS look and feel; ten palettes and size settings in v1 | Owner's choice |
| Repository | Public on GitHub, `khanblair/nudge` | Owner's choice |
| Android Auto Backup | Off (default, not confirmed) | Google backup was not chosen |

## Doc map

| Doc | Answers |
| --- | --- |
| [README.md](README.md) | Where do I start? |
| [product-scope.md](product-scope.md) | What does it do, and why? |
| [architecture.md](architecture.md) | How is it built? |
| [security.md](security.md) | How is it kept safe? |
| [project-structure.md](project-structure.md) | Where does each file live? |
| [build-plan.md](build-plan.md) | What gets built, in what order? |
| [code-standards.md](code-standards.md) | How is code written? |
| [development.md](development.md) | How do I run, test and release it? |
| [library-docs.md](library-docs.md) | Which libraries are allowed? |
| [ui-tokens.md](ui-tokens.md) | What are the design values? |
| [ui-rules.md](ui-rules.md) | How does the UI look and behave? |
| [ui-registry.md](ui-registry.md) | Which components exist? |
| [mobile.md](mobile.md) | How does it behave on the phone? |
| [progress-tracker.md](progress-tracker.md) | Where are we now? |

## Reading order for AI agents

1. [README.md](README.md), this file, then [progress-tracker.md](progress-tracker.md).
2. Only the docs the task needs.
3. For UI work: tokens, rules, registry, in that order.
4. For code: [code-standards.md](code-standards.md) before the first edit, and [security.md](security.md) for keys, network or input.

## Writing style rules

- Simple English: short words, short sentences, active voice. Name the thing and give the number.
- Explain a technical term once, or use the common word.
- No em-dash characters, no emoji, no scattered bold.

| AI slop word or pattern | Write instead |
| --- | --- |
| delve, leverage, utilize, harness, elevate, streamline | use, run, open, improve |
| seamless, robust, cutting-edge, game-changer, comprehensive solution | the concrete property, such as "retries 3 times" |
| "It's worth noting that", "In today's fast-paced world", "Let's dive in" | start with the point |
| "Not just X, but Y", "whether you're A or B" | state the fact once |
| Exactly three adjectives or benefits | list only the true ones |
| A closing recap that repeats the section | stop at the last new fact |
