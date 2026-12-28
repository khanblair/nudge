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
Version 1.1.1 is published with backup and the phone calendar. The `v1.1.0` build stopped before publishing, so that tag has no release. Nothing new has been tried on a device. Next: install 1.1.1 on the phone over 1.0.1 and try backup, import, posting slots and event ideas.

## Phase status
| Phase | Status |
| --- | --- |
| 0 Setup and quality | In progress |
| 1 Data, settings, setup | In progress |
| 2 Logging and progress | In progress |
| 3 Nudges | In progress |
| 4 Ideas and AI | In progress |
| 5 Release v1 | Not started |
| 6 Backup | In progress |
| 7 Phone calendar | In progress |

## Tasks
Task text is in [build-plan.md](build-plan.md). Owners are a default.

| ID | Owner | Status | Note |
| --- | --- | --- | --- |
| T0.1 | Agent | Done | Public `khanblair/nudge` |
| T0.2 | Agent | Done |  |
| T0.3 | Blair and agent | In progress | Preview APK built locally; not yet installed on the phone |
| T0.4 | Agent | Done | Seeded checks fail |
| T0.5 | Agent | Not started |  |
| T0.6 | Agent | Not started |  |
| T0.7 | Agent | Not started |  |
| T0.8 | Agent | Not started |  |
| T1.1 | Agent | Done | Posts survive a force-close |
| T1.2 | Agent | Done | Unit tests |
| T1.3 | Agent | Done | Emulator, light and dark |
| T1.4 | Agent | Done | Emulator |
| T1.5 | Agent | Done | Emulator |
| T1.7 | Agent | Done | Emulator |
| T1.6 | Agent | In progress | Contrast test passes; extra large at 360 dp and restart not checked |
| T2.1 | Agent | Done | Emulator |
| T2.2 | Agent | Done | Unit tests match the board |
| T2.3 | Agent | Done | Table tests for all three rules |
| T2.4 | Agent | Done | Emulator; red days by unit test |
| T2.5 | Agent | Done | Emulator |
| T2.6 | Agent | Done | Switch in Times and streak; silence not checked on a phone |
| T3.1 | Agent | Done | Exact alarm granted on the emulator |
| T3.2 | Agent | Done | Unit tests; one reminder on time |
| T3.3 | Agent | Done | Unit tests |
| T3.4 | Blair | Not started | Needs the phone |
| T3.5 | Agent | In progress | Posted works with the app in the background; closed app and snooze untested |
| T3.6 | Agent | In progress | Registered; opening them untested |
| T4.1 | Agent | In progress | Ideas tab built; airplane mode and recycling not checked on the device |
| T4.2 | Agent | In progress | Add works on the emulator; edit and delete not tried |
| T4.3 | Agent | In progress | Links not tested on the phone |
| T4.4 | Agent | In progress | Unit tests with a fake reply; no real key yet |
| T4.5 | Agent | In progress | Built; needs a real key |
| T4.6 | Agent | In progress | Built; needs a real key |
| T4.7 | Agent | In progress | Messages by unit test; needs a real key |
| T4.8 | Agent | In progress | Draft restore seen; fill-ins and force-close not tried |
| T4.9 | Agent | In progress | Works with the app open; closed app not tried |
| T4.10 | Agent | In progress | Built; needs a real key |
| T4.11 | Agent | In progress | Built; not tried on the device |
| T4.12 | Agent | In progress | Unit tests; not seen offering a newer release on a device |
| T5.1 | Agent | In progress | Secrets, APK and permissions checked; key in logs not checked on a device |
| T5.2 | Agent | Not started |  |
| T5.3 | Blair and agent | Not started |  |
| T5.4 | Agent | In progress | 1.0.0 published; not yet installed on the phone |
| T6.1 | Agent | In progress | Built; export and import round trip passes on a real database in tests; not tried on a device |
| T6.2 | Agent | In progress | Built; folder access after a restart not tried on a device |
| T7.1 | Agent | In progress | Built; no event has been written to a real calendar |
| T7.2 | Agent | In progress | Unit tests show only titles are sent; needs a real key and calendar |

## Decisions log
| Date | Decision | Reason | Docs |
| --- | --- | --- | --- |
| 2026-12-27 | Cloud builds are started by the owner, or on request | Owner | development |
| 2026-12-27 | Website lives in `site/`, deployed by GitHub Actions; screens come from the design board | Owner: use existing images. `docs/` must not be published | development |
| 2026-12-27 | Releases are built on the GitHub runner from a version tag, with the EAS keystore | Owner asked for release setup; no EAS cloud build | development |
| 2026-12-27 | Releases ship arm64, armv7 and universal APKs, with compressed libraries and no x86 | Owner: the 105 MB file was too heavy | development |
| 2026-12-28 | A backup is a new file each time; only the file this install wrote is removed | Android may not truncate on overwrite, and a reinstall must not replace a good backup | architecture |
| 2026-12-28 | The AI address does not travel in a backup | A crafted file must not point the key field at another host | security |
| 2026-12-28 | Turning the calendar off keeps its slot events | Nothing in your calendar is deleted without asking | scope |
| 2026-12-28 | Backup and phone calendar ship together as 1.1.1, with `x86` libraries deleted after merging | Review fixes spanned both; a packaging exclude lost to "pick first" rules | development |

## Open questions
| No. | Question | Owner | Date | Status |
| --- | --- | --- | --- | --- |
| O1 | Go-ahead to build and create the public repo? | Blair | 2026-12-27 | Closed: given |
| O2 | License for the public repo? None means all rights reserved | Blair | 2026-12-27 | Open |
| O3 | Default AI model for each preset? Decide at T4.4 | Agent | 2026-12-27 | Closed: `deepseek-v4-pro` on both |
| O4 | Which platform links open the app's composer on the phone? Test at T4.3 | Agent | 2026-12-27 | Open |
| O5 | Does folder access survive restart for auto backup? Test at T6.2 | Agent | 2026-12-27 | Open: the picker asks for persistent access; not tried on a device |
| O6 | Should a past post dated before install count toward the streak? Today it does | Blair | 2026-12-27 | Open |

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
| 2026-12-27 | Agent | Home, tabs, logging, idea card, "Posted?" on the emulator | Owner review, then stage 3 reminders |
| 2026-12-27 | Agent | Reminders, snooze, icon shortcuts, Calendar, Stats | APK on the phone, then Ideas |
| 2026-12-27 | Agent | Stages 5 and 6: Ideas, AI, share-in, update check, Settings, appearance, week start | APK on the phone; a real AI key |
| 2026-12-28 | Agent | Backup and phone calendar built, with tests; no device check | Release 1.1.0, then try it on the phone |
| 2026-12-28 | Agent | Released 1.1.1; checked signing key, version code, permissions and no `x86`; website and README updated | Try on the phone |

## File changes log
| Date | Change |
| --- | --- |
| 2026-12-27 | Added platform logos and `domain/limits.ts` with its test |
| 2026-12-27 | Added `features/reminders`, `calendar`, `stats`, the reminder planner and `expo-quick-actions` |
| 2026-12-27 | Added `features/settings`, AI, ideas and theme files, Settings routes, `idea.tsx`, `one-idea.tsx` |
| 2026-12-27 | Added `eas.json`; linked the EAS project in `app.json` |
| 2026-12-27 | Added `site/` and the pages and release workflows |
| 2026-12-27 | Added the ABI split plugin and APK naming script; site lists the three files |
| 2026-12-28 | Added backup, calendar, files and slots modules, `events.tsx`, two Settings pages |
| 2026-12-28 | Added `README.md` and four website screens |

## Doc changes log
| Date | Change |
| --- | --- |
| 2026-12-27 | Development: run with `npx expo run:android` |
| 2026-12-27 | Plan reordered to the design; structure, registry, architecture, tokens and code rules match the Home build |
| 2026-12-27 | Structure, registry and architecture match reminders, calendar and stats |
| 2026-12-27 | Scope, registry, structure, architecture, security, tokens and library notes match stages 5 and 6 |
| 2026-12-27 | Development: build profiles and who starts builds |
| 2026-12-27 | Structure and development cover the website |
| 2026-12-27 | Development: release workflow. Security: CI secret, library permissions |
| 2026-12-28 | Scope, plan, architecture, security, structure and registry cover backup and calendar |

## Notes for later
- Learn from which ideas get used and favour that style.
