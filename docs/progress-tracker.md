# Nudge: progress tracker

## How to update
At the end of each session that changed code or docs:

1. Update each touched task.
2. Add a session log row: done and next.
3. Add decisions with reasons; update the locked table in [project-overview.md](project-overview.md) if one changed.
4. Add new questions or blockers.
5. New tasks go in [build-plan.md](build-plan.md) and here.
6. Moved or deleted files: update [project-structure.md](project-structure.md) and add a file change row.
7. Changed docs: add a doc change row.
8. Keep 10 rows per log; move older ones to `docs/archive/progress-tracker-archive-YYYY-MM.md`.

## Status values
`Not started`, `In progress`, `In review`, `Blocked` (reason in open questions), `Done` (the "done when" passes).

## Current phase
Phases 0 and 1: intro and setup run on the emulator.

## Phase status
| Phase | Status |
| --- | --- |
| 0 Setup and quality | In progress |
| 1 Data, settings, setup | In progress |
| 2 Logging and progress | Not started |
| 3 Nudges | Not started |
| 4 Ideas and AI | Not started |
| 5 Release v1 | Not started |
| 6 Backup | Not started |
| 7 Phone calendar | Not started |

## Tasks
Task text is in [build-plan.md](build-plan.md). Owners are a default.

| ID | Owner | Status | Note |
| --- | --- | --- | --- |
| T0.1 | Agent | Done | Public `khanblair/nudge` |
| T0.2 | Agent | In progress | No tabs yet |
| T0.3 | Blair and agent | Not started | Needs the phone |
| T0.4 | Agent | Done | Seeded checks fail |
| T0.5 | Agent | Not started |  |
| T0.6 | Agent | Not started |  |
| T0.7 | Agent | Not started |  |
| T0.8 | Agent | Not started |  |
| T1.1 | Agent | In progress | Setup tables only |
| T1.2 | Agent | Not started |  |
| T1.3 | Agent | In progress | Primitives setup needs |
| T1.4 | Agent | Done | Emulator |
| T1.5 | Agent | Not started |  |
| T1.7 | Agent | Done | Emulator |
| T1.6 | Agent | Not started |  |
| T2.1 | Agent | Not started |  |
| T2.2 | Agent | Not started |  |
| T2.3 | Agent | Not started |  |
| T2.4 | Agent | Not started |  |
| T2.5 | Agent | Not started |  |
| T2.6 | Agent | Not started |  |
| T3.1 | Agent | Not started |  |
| T3.2 | Agent | Not started |  |
| T3.3 | Agent | Not started |  |
| T3.4 | Blair | Not started | Needs the phone |
| T3.5 | Agent | Not started |  |
| T3.6 | Agent | Not started |  |
| T4.1 | Agent | Not started |  |
| T4.2 | Agent | Not started |  |
| T4.3 | Agent | Not started |  |
| T4.4 | Agent | Not started | Needs a key on the phone |
| T4.5 | Agent | Not started |  |
| T4.6 | Agent | Not started |  |
| T4.7 | Agent | Not started |  |
| T4.8 | Agent | Not started |  |
| T4.9 | Agent | Not started |  |
| T4.10 | Agent | Not started |  |
| T4.11 | Agent | Not started |  |
| T4.12 | Agent | Not started |  |
| T5.1 | Agent | Not started |  |
| T5.2 | Agent | Not started |  |
| T5.3 | Blair and agent | Not started |  |
| T5.4 | Agent | Not started |  |
| T6.1 | Agent | Not started | After v1 |
| T6.2 | Agent | Not started | After v1 |
| T7.1 | Agent | Not started | After v1 |
| T7.2 | Agent | Not started | After v1 |

## Decisions log
| Date | Decision | Reason | Docs |
| --- | --- | --- | --- |
| 2026-12-27 | Android, Expo, local data, no backend | Owner | overview |
| 2026-12-27 | Weekly targets and streak; AI, pack and own ideas | Owner | scope |
| 2026-12-27 | DeepSeek and OpenRouter; EAS APK; public repo | Owner | overview |
| 2026-12-27 | Target 2, times 09:00, 19:00, 20:00, 80% rule, pace formula | Default, accepted by "go with suggested" | scope |
| 2026-12-27 | Exact alarms, 30-day nudge window, key bound to host, Auto Backup off | Default, not confirmed | architecture, security |
| 2026-12-27 | Daily reminder continues after targets are met, as "Week done" | Default, not confirmed; a daily message was asked for | scope |
| 2026-12-27 | EAS builds under the `khanblair` account only | Owner | development |
| 2026-12-27 | Ship 10 palettes and appearance settings in v1 | Owner | tokens, scope |
| 2026-12-27 | Default palette Paper orange, size steps, 1.6 text cap | Default, not confirmed | tokens |
| 2026-12-27 | App font choice and an extra small size | Owner | tokens, scope |
| 2026-12-27 | v1 adds reminder buttons, snooze, AI test, fill-ins, autosave, share in, shortcuts, improve, update check, search, haptics | Owner | scope, plan |
| 2026-12-27 | iOS look and feel on Android; Inter as default font | Owner; font by default | tokens, rules |
| 2026-12-27 | Intro slides are in v1; entrances play once, ambient motion loops | Owner; motion by default | scope |
| 2026-12-27 | Budgets, code limits, coverage floor, cut order, package id | Default, not confirmed | architecture, standards, plan |

## Open questions
| No. | Question | Owner | Date | Status |
| --- | --- | --- | --- | --- |
| O1 | Go-ahead to build and create the public repo? | Blair | 2026-12-27 | Closed: given |
| O2 | License for the public repo? None means all rights reserved | Blair | 2026-12-27 | Open |
| O3 | Default AI model for each preset? Decide at T4.4 | Agent | 2026-12-27 | Open |
| O4 | Which platform links open the app's composer on the phone? Test at T4.3 | Agent | 2026-12-27 | Open |
| O5 | Does folder access survive restart for auto backup? Test at T6.2 | Agent | 2026-12-27 | Open |

## Security findings
| Finding | Severity | Status |
| --- | --- | --- |
| None yet | | |

## Session log
| Date | Who | Done | Next |
| --- | --- | --- | --- |
| 2026-12-27 | Blair and agent | Interview, design, this docs set | Answer O1, start T0.1 |
| 2026-12-27 | Agent | Repo created and pushed (T0.1) | Answer O1, start T0.2 |
| 2026-12-27 | Agent | Intro, logo and setup on the emulator (T1.4, T1.7) | Owner review, then T0.2 tabs |

## File changes log
| Date | Change |
| --- | --- |
| 2026-12-27 | Added `docs/` (no code yet) |
| 2026-12-27 | Added `.gitignore`; removed `DESIGN.md`, `QUESTIONS.md`, `form/` |
| 2026-12-27 | Added the app: `src/`, `assets/`, config |
| 2026-12-27 | Setup: a typed niche now enables Next and is added; checked with `npx expo run:android` |

## Doc changes log
| Date | Change |
| --- | --- |
| 2026-12-27 | Created all docs; they replace `DESIGN.md` |
| 2026-12-27 | Added palettes and appearance settings (F11, T1.6) |
| 2026-12-27 | Added F12 to F19 and their tasks |
| 2026-12-27 | iOS look rules, type scale, components |
| 2026-12-27 | Removed stale file names from structure and T0.1 |
| 2026-12-27 | Added the intro to F1, T1.7 and the UI rules |
| 2026-12-27 | Development: run with `npx expo run:android` |

## Notes for later
- Learn from which ideas get used and favour that style.
