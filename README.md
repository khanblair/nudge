# Nudge

An Android app that suggests what to post, reminds you and tracks your weekly targets. It never posts for you.

- **Website and download:** https://khanblair.github.io/nudge/
- **Guide:** https://khanblair.github.io/nudge/guide.html
- **Releases:** https://github.com/khanblair/nudge/releases

## What it does

- One-tap logging, weekly targets per platform and streaks.
- Reminders with answer buttons, a calendar view and stats.
- Ideas from a built-in pack, your own, or your AI provider with your own key.
- Backup to a folder you choose, weekly posting slots in your phone calendar, and ideas from events you pick.

## Install

Download the APK from the website or the releases page. Android 7 or later. `arm64` suits almost all phones, `armv7` older 32-bit ones, and `universal` works on both. `SHA256SUMS` holds their checksums. Install updates over the old version: uninstalling deletes your data unless you have a backup.

## Privacy

There is no server and no account. Network requests go only to the AI provider you set up and to GitHub for the update check. See [docs/security.md](docs/security.md).

## Development

Expo and React Native with TypeScript. Run `bun install`, then `npx expo run:android`. Checks: `bun run typecheck`, `bun run lint`, `bun run test`. See [docs/development.md](docs/development.md) and [docs/project-overview.md](docs/project-overview.md).

No license has been chosen, so all rights are reserved.
