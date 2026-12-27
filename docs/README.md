# Nudge docs

Nudge is an Android app that suggests what to post, reminds you to post and tracks it against weekly targets.

## Doc map

| Doc | Answers |
| --- | --- |
| [project-overview.md](project-overview.md) | What is it, what is in v1, what is decided? |
| [product-scope.md](product-scope.md) | What does each feature do, and why? |
| [architecture.md](architecture.md) | How is the system built? |
| [security.md](security.md) | How are the app and its user kept safe? |
| [project-structure.md](project-structure.md) | Where does each file live? |
| [build-plan.md](build-plan.md) | What gets built, in what order? |
| [code-standards.md](code-standards.md) | How is code written and reviewed? |
| [development.md](development.md) | How do I run, test, build and release? |
| [library-docs.md](library-docs.md) | Which libraries are allowed? |
| [ui-tokens.md](ui-tokens.md) | What are the design values? |
| [ui-rules.md](ui-rules.md) | How does the UI look, read and behave? |
| [ui-registry.md](ui-registry.md) | Which components exist? |
| [mobile.md](mobile.md) | How does it behave on the phone? |
| [progress-tracker.md](progress-tracker.md) | Where are we now? |

## Reading order

1. This file.
2. [project-overview.md](project-overview.md).
3. [progress-tracker.md](progress-tracker.md).
4. Only the docs the task needs. For UI: tokens, rules, registry.

## Keeping docs true

- The owner's instruction wins, then verified code, then docs. Wrong fact: fix the doc. Unclear intent: ask.
- A doc changes in the same commit as the code or decision it describes.
- Delete sections that no longer apply; history is in git.
- Keep tracker logs to 10 rows and archive the rest.
- Each fact has one home; other docs link to it.
