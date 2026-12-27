import type { PaletteId } from '@/theme/palettes';

export type Mode = 'phone' | 'light' | 'dark';
export type AppFont =
  | 'inter'
  | 'phone'
  | 'dm-sans'
  | 'manrope'
  | 'nunito'
  | 'space-grotesk'
  | 'bricolage'
  | 'lora'
  | 'atkinson'
  | 'jetbrains';
export type TitleFont = 'same' | 'bricolage';
export type TextSize = 'xs' | 's' | 'default' | 'l' | 'xl';
export type Density = 'xcompact' | 'compact' | 'comfortable' | 'roomy';
export type ButtonSize = 'small' | 'standard' | 'large' | 'xlarge';
export type Corners = 'sharp' | 'rounded' | 'round';
export type HomeOrder = 'idea' | 'behind';

export type Appearance = {
  palette: PaletteId;
  mode: Mode;
  appFont: AppFont;
  titleFont: TitleFont;
  textSize: TextSize;
  density: Density;
  buttonSize: ButtonSize;
  corners: Corners;
  highContrast: boolean;
  homeOrder: HomeOrder;
};

export const DEFAULT_APPEARANCE: Appearance = {
  palette: 'paper',
  mode: 'phone',
  appFont: 'inter',
  titleFont: 'same',
  textSize: 'default',
  density: 'comfortable',
  buttonSize: 'standard',
  corners: 'rounded',
  highContrast: false,
  homeOrder: 'idea',
};

export type Option<K extends string> = { key: K; label: string; hint?: string };

export const MODES: Option<Mode>[] = [
  { key: 'phone', label: 'Phone' },
  { key: 'light', label: 'Light' },
  { key: 'dark', label: 'Dark' },
];

export const APP_FONTS: Option<AppFont>[] = [
  { key: 'inter', label: 'Inter', hint: 'Default' },
  { key: 'phone', label: 'Phone font', hint: 'Android system' },
  { key: 'dm-sans', label: 'DM Sans', hint: 'Sans' },
  { key: 'manrope', label: 'Manrope', hint: 'Sans' },
  { key: 'nunito', label: 'Nunito', hint: 'Sans' },
  { key: 'space-grotesk', label: 'Space Grotesk', hint: 'Sans' },
  { key: 'bricolage', label: 'Bricolage', hint: 'Sans' },
  { key: 'lora', label: 'Lora', hint: 'Serif' },
  { key: 'atkinson', label: 'Atkinson Hyperlegible', hint: 'Easy reading' },
  { key: 'jetbrains', label: 'JetBrains Mono', hint: 'Fixed width' },
];

export const TITLE_FONTS: Option<TitleFont>[] = [
  { key: 'same', label: 'Same as app' },
  { key: 'bricolage', label: 'Bricolage' },
];

export const TEXT_SIZES: Option<TextSize>[] = [
  { key: 'xs', label: 'Extra small' },
  { key: 's', label: 'Small' },
  { key: 'default', label: 'Default' },
  { key: 'l', label: 'Large' },
  { key: 'xl', label: 'Extra large' },
];

export const DENSITIES: Option<Density>[] = [
  { key: 'xcompact', label: 'Extra compact' },
  { key: 'compact', label: 'Compact' },
  { key: 'comfortable', label: 'Comfortable' },
  { key: 'roomy', label: 'Roomy' },
];

export const BUTTON_SIZES: Option<ButtonSize>[] = [
  { key: 'small', label: 'Small' },
  { key: 'standard', label: 'Standard' },
  { key: 'large', label: 'Large' },
  { key: 'xlarge', label: 'Extra large' },
];

export const CORNER_STYLES: Option<Corners>[] = [
  { key: 'sharp', label: 'Sharp' },
  { key: 'rounded', label: 'Rounded' },
  { key: 'round', label: 'Extra round' },
];

export const HOME_ORDERS: Option<HomeOrder>[] = [
  { key: 'idea', label: 'Idea card' },
  { key: 'behind', label: 'Behind pace' },
];

export const TEXT_SCALE: Record<TextSize, number> = { xs: 0.8, s: 0.9, default: 1, l: 1.15, xl: 1.3 };
export const DENSITY_SCALE: Record<Density, number> = { xcompact: 0.5, compact: 0.7, comfortable: 1, roomy: 1.3 };
export const BUTTON_HEIGHT: Record<ButtonSize, number> = { small: 40, standard: 48, large: 56, xlarge: 64 };
export const RADIUS: Record<Corners, { card: number; button: number; tile: number; log: number }> = {
  sharp: { card: 6, button: 6, tile: 6, log: 8 },
  rounded: { card: 18, button: 14, tile: 11, log: 999 },
  round: { card: 28, button: 999, tile: 16, log: 999 },
};

/** The phone's font size times ours never passes this. */
export const MAX_TEXT_SCALE = 1.6;

export const textScale = (size: TextSize, phoneScale: number): number =>
  Math.min(TEXT_SCALE[size], MAX_TEXT_SCALE / phoneScale);

export const labelOf = <K extends string>(options: Option<K>[], key: K): string =>
  options.find((o) => o.key === key)?.label ?? key;

/** Settings keys, one per appearance field. */
export const APPEARANCE_KEYS: Record<keyof Appearance, string> = {
  palette: 'palette',
  mode: 'mode',
  appFont: 'app_font',
  titleFont: 'title_font',
  textSize: 'text_size',
  density: 'density',
  buttonSize: 'button_size',
  corners: 'corners',
  highContrast: 'high_contrast',
  homeOrder: 'home_order',
};

/** A stored value that is missing or unknown falls back to the default. */
export function parseAppearance(read: (key: string) => string | null, palettes: readonly string[]): Appearance {
  const pick = <K extends string>(field: keyof Appearance, allowed: readonly string[], fallback: K): K => {
    const stored = read(APPEARANCE_KEYS[field]);
    return stored !== null && allowed.includes(stored) ? (stored as K) : fallback;
  };
  const keys = <K extends string>(options: Option<K>[]) => options.map((o) => o.key);
  const d = DEFAULT_APPEARANCE;
  return {
    palette: pick('palette', palettes, d.palette),
    mode: pick('mode', keys(MODES), d.mode),
    appFont: pick('appFont', keys(APP_FONTS), d.appFont),
    titleFont: pick('titleFont', keys(TITLE_FONTS), d.titleFont),
    textSize: pick('textSize', keys(TEXT_SIZES), d.textSize),
    density: pick('density', keys(DENSITIES), d.density),
    buttonSize: pick('buttonSize', keys(BUTTON_SIZES), d.buttonSize),
    corners: pick('corners', keys(CORNER_STYLES), d.corners),
    highContrast: read(APPEARANCE_KEYS.highContrast) === '1',
    homeOrder: pick('homeOrder', keys(HOME_ORDERS), d.homeOrder),
  };
}
