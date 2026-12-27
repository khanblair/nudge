# Nudge: development

`bun run lint`, `typecheck` and `test` work. To run the app on an emulator or a connected phone, set `ANDROID_HOME` and a JDK 21 `JAVA_HOME`, then run `npx expo run:android`. It builds a debug app, installs it and starts Metro. The first build takes about 8 minutes.

## Required tools

| Tool | Minimum | Check |
| --- | --- | --- |
| Node | 22.13 | `node -v` |
| bun | 1.3 | `bun --version` |
| EAS CLI | 28.5 | `eas --version` |
| Expo access to the `khanblair` account | owner | `eas whoami` |
| Android SDK with platform tools | any | `adb version` |
| JDK | 21 | `"$JAVA_HOME/bin/java" -version` |
| Android phone | Android 7 or later | Settings, About phone |

## First-time setup

1. `git clone git@github.com:khanblair/nudge.git && cd nudge`
2. `bun install`
3. `eas login`
4. `eas build -p android --profile development`, then install that APK on the phone.

## Workspace layout

One package. See [project-structure.md](project-structure.md).

## Dev mode (planned)

`bunx expo start --dev-client`, then open the Nudge dev app on the phone on the same network. Metro serves on port 8081. You see the app reload on each save.

## Environment variables

None. The AI key is typed into the app. Never put a key in a file, `app.json` or an EAS variable.

## Real services and keys in dev

Only the AI provider is real. Use a separate test key with a low spend limit. Type it on the phone, not into code or tests. Tests use a fake reply and never call a provider.

## Everyday commands (planned)

| Task | Command |
| --- | --- |
| Build, install and run | `npx expo run:android` |
| Run an installed dev app | `bunx expo start --dev-client` |
| Lint | `bun run lint` |
| Type check | `bun run typecheck` |
| All tests | `bun run test` |
| One file | `bun run test src/domain/pace.test.ts` |
| Slop check | `bun run check-slop` |
| Audit | `bun audit` |

Run tests with `bun run test` (Jest), not `bun test`.

## Testing notes

Reset data by clearing the app's storage in Android settings. To test nudges, move the times a few minutes ahead. Cloud builds take more than a minute: run them in the background.

## Cloud builds

The project is `@khanblair/nudge` on EAS, linked in `app.json`. Profiles are in `eas.json`. No build has been run yet. The owner starts cloud builds; agents start one only when asked.

| Profile | Output | Command |
| --- | --- | --- |
| development | Debug APK with the dev client | `eas build -p android --profile development` |
| preview | Release APK to install on the phone | `eas build -p android --profile preview` |
| production | App bundle (AAB) for Google Play; it cannot be installed directly | `eas build -p android --profile production` |

The first build asks to create the Android keystore; answer yes. `versionCode` is kept by EAS (`appVersionSource: remote`) and raised on each production build. Package id `com.khanblair.nudge` (default, not confirmed).

## Signing

Builds belong to the Expo account `khanblair` and no other: set `"owner": "khanblair"` in `app.json` before `eas init`. EAS creates and keeps the keystore there. Download a copy and keep it in a password manager, never in the repository; a lost keystore means uninstalling before the next install, which deletes data.

## Versions

App version is `major.minor.patch`, starting at 1.0.0, set in `app.json`.

## Release steps

1. Checks green on the release commit.
2. Run the release security checklist in [security.md](security.md).
3. Raise the version, tag `vX.Y.Z`.
4. Build the preview APK, install it over the old one, then attach it to a GitHub release tagged `vX.Y.Z` (the update check reads this).
5. Smoke test: open, log a post, check the next scheduled nudge, fetch one AI idea.
6. Rollback: Android does not install a lower `versionCode`. Revert the change and build again with a higher one.

## Troubleshooting

| Symptom | Cause | Fix |
| --- | --- | --- |
| No notifications | Permission or channel off | Allow in Android settings |
| Notifications late | Battery saver or no exact alarm | Set Nudge to unrestricted battery use |
| APK will not install | Different signing key | Uninstall (data is lost), install again |
| AI error 401 | Wrong or revoked key | Enter a new key |
| AI error 402 or 429 | No credit or rate limit | Top up or wait |
| App cannot reach Metro | Different network | Same Wi-Fi, or `--tunnel` |
