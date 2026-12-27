# Nudge: code standards

## Repo layout

See [project-structure.md](project-structure.md).

## General rules

- Write the simplest code that passes the tests.
- Names match the glossary: platform, post, target, streak, idea, nudge.
- Handle errors where something can be done about them. No empty `catch`.

## Per-language rules

**TypeScript:** strict mode, no `any`, no non-null `!` without a comment. Validate outside data with zod. Domain functions are pure and take `now` as an argument. Function components and hooks only.

**SQL:** parameters only, never string building. Schema changes only through a new migration. Multi-row writes in a transaction.

**JSON content:** `idea-pack.json` passes its schema in a test.

## Styling

Components take colours, type, spacing, radius and touch size from `useTheme()` or `useStyles()` in `src/theme/use-theme.ts`, not from `tokens.ts`, so palettes and sizes can change. No raw colours in components. `StyleSheet` only.

## Testing and coverage

- `bun run test`. Floor: 90% lines in `src/domain` (default, not confirmed).
- A bug fix starts with a failing test.
- Fix the clock and time zone in date tests; include Sunday to Monday and 31 December.

## Secure coding

Follow [security.md](security.md): keys only through `services/secrets`, no secrets or note text in logs, HTTPS only, AI output is untrusted.

## Performance

Budgets are in [architecture.md](architecture.md). Virtualise long lists. No database query inside a list row.

## Git workflow

- Branches: `feat/`, `fix/`, `docs/`, `chore/`.
- Commits: conventional format, imperative, one change each.
- Changes go through a pull request with green checks; keep it under 400 changed lines where possible.

## Code smells

| Limit (default, not confirmed) | Value |
| --- | --- |
| Function length | 50 lines (components 80) |
| File length | 300 lines |
| Parameters | 4 |
| Nesting | 3 |
| Cyclomatic complexity | 10 |

Watch for: copied screen logic, date maths in components, flags that switch behaviour, dead code, comments that restate code. Tools: ESLint limits, `tsc`, tests.

Review checklist: one reason to change per file; names from the glossary; errors visible to the user; no unused export; tests would fail without the change.

## AI slop in code, tests and writing

| Tell | Do instead | Caught by |
| --- | --- | --- |
| Comment narrating each line | Comment only the why | Review |
| Wrapper or option nobody uses | Delete it | Review, lint unused |
| `try`/`catch` that hides errors | Let it surface or handle it | Lint, review |
| Test that only checks a mock was called | Assert the result | Review |
| Made-up package or API | Check registry and current docs | Type check, install |
| Slop words, emoji, em-dash character | Plain words | `check-slop` |

Word list: writing style rules in [project-overview.md](project-overview.md).

## Writing and copy

Same writing style rules. UI copy rules are in [ui-rules.md](ui-rules.md).

## Rules for AI agents

- Read [README.md](README.md), then this file, before the first edit.
- Ask with `AskUserQuestion` when a requirement is unclear and no sensible default exists, and before any action with a wide blast radius. Use simple English: what each option means and what changes; recommended option first. For small, reversible work, pick the default and write no plan. If the tool is missing, ask in chat.
- Change only what the task needs; report other problems.
- Run lint, type check and tests before saying done; quote real output on failure.
- No new dependency without an entry in [library-docs.md](library-docs.md).
- Update [project-structure.md](project-structure.md) and [progress-tracker.md](progress-tracker.md) in the same change.
