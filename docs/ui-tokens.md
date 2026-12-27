# Nudge: design tokens

## Design direction

Nudge looks and feels like an iOS app, although it runs on Android: large titles, grouped inset lists, translucent bars, soft springs. Tinted neutrals with one accent. The default is warm paper with burnt orange. It avoids purple-blue gradients, glass cards, emoji icons and a grid of identical stat cards. The signature detail is a seven-mark week strip on Home.

## Colors

The user picks one of ten palettes in Settings. Default: Paper orange (default, not confirmed). Every palette has the same tokens in light and dark. `src/theme/palettes.ts` is the source in code; change both together. Design board: `design/Nudge design board.html`, local only.

| Token | Use |
| --- | --- |
| `bg`, `surface` | Screen; cards and sheets |
| `bar` | Tab bar; solid until blur is added |
| `text`, `textMuted` | Main and secondary text |
| `line`, `control` | Decorative dividers; input and control borders, upcoming marks |
| `accent`, `accentSoft`, `onAccent` | Primary action and progress; selected background; text on accent |
| `success`, `warning`, `danger` | Posted or met; behind pace; missed, errors, delete |
| `tile` | Icon tile background |

### Light

| Palette | bg | surface | text | textMuted | line | control | accent | accentSoft | onAccent | success | warning | danger | tile |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Paper orange | #F7F6F3 | #FFFFFF | #1C1B19 | #66635C | #E4E1DA | #85807A | #A8490D | #FBEEE4 | #FFFFFF | #2A7248 | #7D5800 | #B3261E | #F1EFEA |
| Graphite | #F4F4F6 | #FFFFFF | #1C1C21 | #66666E | #E3E3E8 | #83838C | #45474E | #EBEBEF | #FFFFFF | #3F7259 | #855A38 | #9C4A45 | #F1F1F4 |
| Forest | #F3F5F1 | #FFFFFF | #17201B | #5A665F | #DFE5DD | #7A867E | #1E6B4F | #E3F0E9 | #FFFFFF | #1E6B4F | #7A5700 | #A93A30 | #EDF1EB |
| Ink blue | #F4F5F8 | #FFFFFF | #161A23 | #596072 | #E1E4EC | #7C8396 | #2B4FA8 | #E7ECF9 | #FFFFFF | #2A7248 | #7D5800 | #B3261E | #EEF0F6 |
| Berry | #F8F4F5 | #FFFFFF | #221A1D | #6B5C61 | #EADFE2 | #8C7D82 | #9C2F5B | #F8E6EE | #FFFFFF | #2A7248 | #7D5800 | #B3261E | #F3ECEE |
| Teal | #F2F6F6 | #FFFFFF | #13201F | #55676A | #DCE6E6 | #748789 | #0E6B75 | #DFF1F2 | #FFFFFF | #2A7248 | #7D5800 | #B3261E | #EBF2F2 |
| Plum | #F6F4F8 | #FFFFFF | #1D1923 | #625B6E | #E6E1EC | #847D92 | #6B3FA0 | #EFE8F7 | #FFFFFF | #2A7248 | #7D5800 | #B3261E | #F0EDF4 |
| Espresso | #F5F1EC | #FFFFFF | #221B15 | #675A4F | #E5DDD3 | #877A6E | #6F4A32 | #F1E7DD | #FFFFFF | #2A7248 | #7D5800 | #B3261E | #EFE9E2 |
| Olive | #F5F5EE | #FFFFFF | #1D1F14 | #5F6250 | #E2E3D5 | #7F8270 | #55651A | #ECF0DA | #FFFFFF | #2A7248 | #7D5800 | #B3261E | #EEEFE4 |
| Mono | #FFFFFF | #FFFFFF | #000000 | #4A4A4A | #DDDDDD | #767676 | #111111 | #EEEEEE | #FFFFFF | #1F6B3F | #6E4D00 | #A11D16 | #F2F2F2 |

### Dark

| Palette | bg | surface | text | textMuted | line | control | accent | accentSoft | onAccent | success | warning | danger | tile |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Paper orange | #161513 | #1F1E1B | #EEECE6 | #A5A198 | #35332E | #77736A | #F08C45 | #33251A | #1A1208 | #6CC490 | #E0B34A | #F2928A | #2A2925 |
| Graphite | #1A1A1E | #232327 | #EDEDF1 | #9C9CA5 | #333339 | #73737D | #C6C8CE | #34343B | #17181B | #86B7A0 | #CBA37F | #D99590 | #2D2D33 |
| Forest | #111513 | #1A201C | #E8EEE9 | #9AA8A0 | #2C352F | #6C7A71 | #6FCBA3 | #1F332A | #0C1F17 | #6FCBA3 | #DDB45C | #F09389 | #242C27 |
| Ink blue | #12141B | #1B1E27 | #E9EBF2 | #9BA2B5 | #2E3341 | #6F778C | #8FACF5 | #242C45 | #0E1630 | #6CC490 | #E0B34A | #F2928A | #262A36 |
| Berry | #171214 | #201A1D | #F0E9EB | #AC9DA2 | #37292F | #7D6B72 | #F08BB4 | #3A222D | #2A0A18 | #6CC490 | #E0B34A | #F2928A | #2B2327 |
| Teal | #0F1516 | #182022 | #E6EFEF | #96AAAD | #293537 | #67797C | #5CC8D0 | #1B3336 | #05191C | #6CC490 | #E0B34A | #F2928A | #222D2F |
| Plum | #141219 | #1E1B25 | #ECE9F2 | #A39DB2 | #322D3D | #746D86 | #BC9AF0 | #2F2545 | #1B0C33 | #6CC490 | #E0B34A | #F2928A | #292533 |
| Espresso | #17120F | #211B17 | #F0E9E2 | #AC9E92 | #382E27 | #7C6D61 | #D9A87E | #352820 | #22140A | #6CC490 | #E0B34A | #F2928A | #2C241F |
| Olive | #13140F | #1D1F17 | #ECEDE2 | #A2A591 | #31342A | #72766A | #B5C96A | #2A3119 | #161B04 | #6CC490 | #E0B34A | #F2928A | #272A20 |
| Mono | #000000 | #0E0E0E | #FFFFFF | #BDBDBD | #2B2B2B | #7A7A7A | #FFFFFF | #242424 | #000000 | #7BD6A0 | #F0C35A | #FF9C94 | #1A1A1A |

The intro adds `introTint`, `glass`, `glassLine`, `lift` and `shade` for its wash, floating cards and shadows, and gold `#F2B544` for the logo dot and sparkles. Its art is in `assets/art/` in Paper orange only.

## Contrast rules

Body text needs 4.5:1. Large text and control borders need 3:1. `line` is decorative only. Never show meaning by colour alone: pair it with an icon or word.

All ten palettes pass in both modes: text and muted text at 4.5:1; accent, success, danger and control borders at 3:1 on `surface`; `onAccent` on `accent` and `warning` on `surface` at 4.5:1. A unit test enforces this (T1.6).

With High contrast on, `textMuted` takes the value of `text` and `line` takes the value of `control`.

## Typography

The user picks the app font. Default: Inter for everything, the closest open font to Apple's. Apple's SF Pro and SF Symbols are licensed for Apple platforms only and are never shipped. Titles can use Bricolage Grotesque instead.

| App font | Note |
| --- | --- |
| Inter (default) | iOS-like |
| Phone font | Android system font |
| DM Sans, Manrope, Nunito, Space Grotesk, Bricolage | Sans |
| Lora | Serif |
| Atkinson Hyperlegible | Easy reading |
| JetBrains Mono | Fixed width |

All are bundled with the app, so they work offline; all are free to ship (open font licenses, confirm each at T1.6). Numbers use tabular figures. Text follows the phone's font size.

| Token | Size / line | Weight | Use |
| --- | --- | --- | --- |
| `display` | 40 / 48 | 700 | Days left, streak |
| `largeTitle` | 34 / 41 | 700 | Screen titles |
| `title` | 22 / 28 | 700 | Section titles, sheet titles |
| `headline` | 17 / 22 | 600 | Row and card titles |
| `body` | 17 / 22 | 400 | Text |
| `subheadline` | 15 / 20 | 400 | Secondary text, buttons |
| `footnote` | 13 / 18 | 400 | Group labels, hints |
| `caption` | 12 / 16 | 400 | Dates |

## Spacing and radius

Spacing: `1`=4, `2`=8, `3`=12, `4`=16, `6`=24, `8`=32. Vertical spacing is multiplied by the density setting.

| Corners setting | Card | Button | Icon tile | Log button |
| --- | --- | --- | --- | --- |
| Sharp | 6 | 6 | 6 | 8 |
| Rounded (default) | 18 | 14 | 11 | full |
| Extra round | 28 | full | 16 | full |

Chips are always full.

## Size settings

| Setting | Options (default in bold) | Effect |
| --- | --- | --- |
| Text size | Extra small 0.8, Small 0.9, **Default 1.0**, Large 1.15, Extra large 1.3 | Scales text, icons, tiles and day marks |
| Spacing | Extra compact 0.5, Compact 0.7, **Comfortable 1.0**, Roomy 1.3 | Scales vertical padding and gaps |
| Button size | Small 40, **Standard 48**, Large 56, Extra large 64 | Button height and log button |
| App font | Ten fonts above | All text |
| Title font | **Same as app**, Bricolage | Titles and large numbers |

The text setting multiplies the phone's font size; the combined scale is capped at 1.6. No text renders below 11. A Small button looks 40 tall but keeps a 48 touch area, and no setting makes a touch target smaller than 48.

## Borders and elevation

One 1 px `line` border for cards. No shadow by default. Two levels only: `0` none, `1` sheets and toasts.

## Focus

A 2 px `accent` ring with 2 px offset for keyboard and switch access. Pressed state uses `accentSoft`.

## Motion

`fast` 120 ms, `base` 200 ms, `slow` 280 ms. Ease out on enter, ease in on exit; exit is faster. With reduced motion on, no movement, only fades.

## Layout sizes and breakpoints

Screen padding 16. Touch target 48; the week strip days are the one exception, about 42 wide, since seven do not fit at 48. Tab bar 64 plus bottom inset. Target widths: 360 to 430 dp. Base layout has no breakpoint; above 600 dp, content is centred at 600 wide.

## Layers

`content` 0, `tabbar` 10, `sheet` 20, `dialog` 30, `toast` 40.

## Icons

Lucide, stroke 1.75, sizes 16, 20, 24. Each platform shows its own logo from Font Awesome brands beside its name, in one theme colour (`components/ui/platform-icon.tsx`).

## Charts

One bar per platform in `accent` on an `accentSoft` track, list order, with the number as text. No pie charts.

## Themes

React Native has no CSS variables. `src/theme/palettes.ts` holds the ten palettes and `tokens.ts` the type scale, spacing and fixed sizes. `build-theme.ts` makes one theme from the appearance settings, the light or dark mode and the phone's font size. `useTheme()` returns colours, fonts, type, radius, spacing, `v()` for vertical spacing, `sz()` for sizes that follow the text size, and the button height; `useStyles(make)` builds a style sheet from them. Components never branch on the theme name or read a setting.

Lucide icons do not yet follow the text size.
