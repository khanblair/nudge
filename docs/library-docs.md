# Nudge: libraries

## Rules for adding a library

Check this file first. A new library needs: a clear need, recent releases and an answered issue tracker, an MIT, ISC, BSD or Apache license, small added size, no overlap with one already listed, and no open high advisory. Ask before adding an unlisted one, and add the row in the same change. Install with `bunx expo install` so versions match the SDK.

## Libraries by area

| Area | Library | Major | Use | Reason |
| --- | --- | --- | --- | --- |
| Core | expo | 58 | App platform | Chosen stack |
| Core | react-native / react | 0.88 / 19 | UI | Set by SDK 58 |
| Core | typescript | 6 | Types | Set by the SDK template |
| Dev | expo-dev-client | 58 | Development builds | Required by the dev commands |
| Navigation | expo-router | 58 | File routes, tabs | Expo default |
| Data | expo-sqlite | 58 | Database | Built in, offline |
| Secrets | expo-secure-store | 58 | AI key | Keystore backed |
| Nudges | expo-notifications | 58 | Local notifications | Schedules dated alarms |
| Look | expo-blur (not installed yet) | 58 | Translucent bars | Official; needs `BlurTargetView` on Android |
| Motion | react-native-reanimated, react-native-gesture-handler | SDK set | Springs, sheets, swipes, wheel | In the Expo template |
| Ideas | expo-clipboard | 58 | Copy text | Official |
| Ideas | expo-share-intent | 9 | Receive shared text | Community, MIT, supports SDK 58 |
| Shortcuts | expo-quick-actions | 6 | Icon shortcuts | Community, MIT |
| Feel | expo-haptics | 58 | Vibration on log | Official |
| Links | expo-linking | 58 | Open apps and sites | Official |
| Validation | zod | 4 | AI replies, settings | Small, typed |
| Dates | date-fns | 4 | Week and month maths | Pure functions |
| Icons | lucide-react-native | 1 | Icons | One consistent set |
| Icons | react-native-svg | 15 | Needed by icons | Expo supported |
| Icons | @fortawesome/free-brands-svg-icons | 7 | Platform logos, drawn with react-native-svg | Has all six; icons CC BY 4.0, code MIT |
| Font | expo-font, @expo-google-fonts/* (bricolage-grotesque, inter, dm-sans, manrope, nunito, space-grotesk, lora, atkinson-hyperlegible, jetbrains-mono) | 58, 0.4 | User-chosen fonts | Bundled, offline |
| Backup | expo-file-system | 58 | Folder access, backup and import files | Official; its pickers replace expo-document-picker |
| Calendar | expo-calendar | 58 | Phone calendar | Official; use the default export, not `expo-calendar/legacy` |
| Test | jest, jest-expo, @testing-library/react-native | 29 or 30, 58, 14 | Tests | Expo preset |
| Lint | eslint, eslint-config-expo | 8.10 or later, 58 | Lint | Expo preset |

Packages the Expo template and these libraries require (for example navigation peers) are also approved. Exact versions live in `bun.lock`.

## Usage notes and gotchas

| Library | Do | Avoid |
| --- | --- | --- |
| expo-notifications | Create the channel before asking permission on Android 13+; check exact alarm permission | Assuming exact time without it |
| expo-sqlite | Use parameters and transactions | Building SQL from strings |
| expo-secure-store | Store only small secrets | Using it as a database |
| expo-share-intent | Keep `disableIOS: true` in `app.json`; without an `ios` section prebuild fails | Using it in Expo Go |
| @expo-google-fonts/* | Import one weight by its path, such as `inter/400Regular` | Importing the package root, which bundles every weight |
| zod | `safeParse` outside data | Casting with `as` |
| expo-file-system | Write a new file, then delete the old one | Overwriting a picked file; Android may keep the old tail |
| date-fns | Pass `weekStartsOn` from settings | UTC dates for local days |
| expo-calendar | Test in a development build | Expecting it in Expo Go |

Fetch current official docs before using an API from memory.

## Open library decisions

None.

## Banned libraries

| Library | Why | Use instead |
| --- | --- | --- |
| @react-native-async-storage/async-storage | Second store for the same data | expo-sqlite |
| moment | Large, mutable | date-fns |
| Vendor AI SDKs | One endpoint only | `fetch` |
| Analytics or ad SDKs | Data stays on the phone | Nothing |
| NativeWind or a UI kit | Second styling system | Tokens and `StyleSheet` |
| react-native-paper, datetimepicker | Material look | Our own iOS-style components |
