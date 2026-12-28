# Nudge: security

## Threat model

| Protect | From | Trust boundary |
| --- | --- | --- |
| AI API key (costs money) | Theft from repo, build, backup, logs or a wrong host | Phone to provider |
| Posting history, ideas, notes | Other apps, a lost phone, cloud copies | App sandbox |
| The installed app | Tampered or malicious dependency or build | Repository to EAS to phone |
| The public repository | Leaked keys or personal data | Developer machine to GitHub |

Not defended: a rooted or already compromised phone, or someone holding the unlocked phone.

## Authentication and device pairing

Not applicable: there are no accounts, servers or second devices. The phone's screen lock is the only gate. An in-app lock is not planned.

## Authorization and permission modes

Not applicable: one user, no roles or agent permission modes. Android permissions are the only grants.

| Permission | Why | Asked | If denied |
| --- | --- | --- | --- |
| Notifications | Nudges | End of setup | Banner; the app works |
| Exact alarm: `USE_EXACT_ALARM` (Android 13+), `SCHEDULE_EXACT_ALARM` (Android 12) | On-time nudges | Declared by the app; on Android 12 the owner may need to allow it in system settings | Times become approximate |
| Start after reboot | Keep nudges scheduled | Added by the library | None |
| Internet | AI requests | Normal permission | AI off |
| Added by libraries | Vibration, network state, wake lock, biometric (secure storage), push receive, install referrer and launcher badge permissions | Not asked; none is a runtime prompt | None |
| Calendar (`READ_CALENDAR`, `WRITE_CALENDAR`) | Slots and events | When turned on | Feature off |

## Secrets and credential storage

- The AI key is stored only in secure storage (Android Keystore backed), one entry per provider, never in SQLite, logs, backups, crash text or the repository.
- A key is bound to the host it was entered for. Changing the URL to another host asks for the key again.
- The key field is masked after saving.
- The Android signing keystore is held by EAS on the `khanblair` Expo account. The release workflow needs one repository secret, `EXPO_TOKEN`, to read that keystore; only tag builds use it. It belongs to a robot user with the Developer role on that account alone.

## Network exposure and remote access

Nudge opens no port and accepts no connections. Remote access: not applicable. Outgoing calls go only to the chosen AI URL and, for the update check (daily if on, or by button), to `api.github.com`, both over HTTPS; `http://` URLs are refused. When a typed AI address cannot be reached, one request with no key or data goes to the provider's own address, to tell no network from a wrong address. No analytics, ads or crash service in v1.

## Webhook verification

Not applicable: there is no server to receive webhooks.

## Untrusted input

| Input | Risk | Rule |
| --- | --- | --- |
| AI reply | Bad shape, harmful or false text, links | Validate with zod, cap lengths, render as plain text, never open links from it |
| Links typed on a post | Unsafe scheme | Open only `http` and `https` |
| Own notes and ideas | SQL injection | Parameterised queries only |
| Shared text and links from other apps | Huge or unsafe content | Cap length, store as plain text, open only `http` and `https` |
| GitHub release reply | Wrong link or version | Validate; open only the fixed repository's release page; never auto-install |
| Calendar titles | Private data, instructions aimed at the AI | Only picked titles, cut to 120 characters and quoted; reply checked like any other |
| Backup file import | Crafted file | Size checked before reading, version and every value checked, only listed setting keys taken (never the AI address or key state), confirm before replacing, one transaction |
| Imported skills, MCP servers, agent output | Not applicable: the app runs no agents or plugins | |

## Sandboxing and blast radius

The Android app sandbox holds all data. No storage permission is requested; backup uses the folder you pick. Worst case for a leaked key is provider spend: use a separate key for Nudge and set a spend limit at the provider.

## Supply chain

- Add libraries only by the rules in [library-docs.md](library-docs.md). Commit `bun.lock`.
- Before installing, check the exact package name on the registry and its repository, to avoid made-up or look-alike names.
- Run the dependency audit in CI. Do not run install scripts from unknown packages.
- Every APK is signed with the one EAS keystore (see [development.md](development.md)). Install only APKs from the project's own EAS builds or GitHub releases. Over-the-air updates are not used in v1.

## Data privacy and retention

- Stored on the phone: posts, ideas, notes, links, niches, settings.
- Sent to the AI provider: niches, goals, style, language, platform, text you ask to rewrite or improve (including shared text you choose to improve), and the titles of calendar events you pick.
- The update check sends no data of yours; GitHub sees the phone's IP address. The provider's own retention terms apply.
- Kept until you delete it or uninstall. Android Auto Backup is off (`allowBackup: false`).
- The public repository holds no personal answers, keys or exported data.
- A backup file is plain text with your posts, links, notes and ideas. It is written only to the folder you pick; anyone who can read that folder can read it.

## Audit log

Not applicable: single user, no privileged actions. Post history with creation time is the only record.

## Secure defaults

- AI is off until a key is entered. Automatic backup is off until turned on. No telemetry.
- Calendar access is not requested until turned on.

## Release security checklist

1. Secret scan and dependency audit pass on the release commit.
2. No key or personal data in the repository or `app.json`.
3. Release APK: `allowBackup` is false and only the listed permissions appear.
4. An `http://` AI URL is refused; a changed host asks for the key.
5. Logs from a release run show no key.
6. The APK published on GitHub Releases is public: confirm it holds no key or personal data.

## Incident response

| Event | Do |
| --- | --- |
| API key leaked or phone lost | Revoke the key at the provider, create a new one, check usage |
| Secret committed | Revoke first, then remove it and record it in the tracker |
| Bad dependency | Remove or pin, rebuild, reinstall |
| Expo account compromised | Change password, turn on two-factor, check builds and keystore |

## Reporting a vulnerability

Use GitHub private vulnerability reporting on `khanblair/nudge` (turned on in T0.1). Do not open a public issue for a security problem. No response time is promised.
