// The ten palettes of docs/ui-tokens.md. Change the doc and this file together.

export type BaseColors = {
  bg: string;
  surface: string;
  text: string;
  textMuted: string;
  line: string;
  control: string;
  accent: string;
  accentSoft: string;
  onAccent: string;
  success: string;
  warning: string;
  danger: string;
  tile: string;
};

export type PaletteId = 'paper' | 'graphite' | 'forest' | 'ink' | 'berry' | 'teal' | 'plum' | 'espresso' | 'olive' | 'mono';

export const PALETTES: { id: PaletteId; name: string; light: BaseColors; dark: BaseColors }[] = [
  {
    id: 'paper',
    name: 'Paper orange',
    light: { bg: '#F7F6F3', surface: '#FFFFFF', text: '#1C1B19', textMuted: '#66635C', line: '#E4E1DA', control: '#85807A', accent: '#A8490D', accentSoft: '#FBEEE4', onAccent: '#FFFFFF', success: '#2A7248', warning: '#7D5800', danger: '#B3261E', tile: '#F1EFEA' },
    dark: { bg: '#161513', surface: '#1F1E1B', text: '#EEECE6', textMuted: '#A5A198', line: '#35332E', control: '#77736A', accent: '#F08C45', accentSoft: '#33251A', onAccent: '#1A1208', success: '#6CC490', warning: '#E0B34A', danger: '#F2928A', tile: '#2A2925' },
  },
  {
    id: 'graphite',
    name: 'Graphite',
    light: { bg: '#F4F4F6', surface: '#FFFFFF', text: '#1C1C21', textMuted: '#66666E', line: '#E3E3E8', control: '#83838C', accent: '#45474E', accentSoft: '#EBEBEF', onAccent: '#FFFFFF', success: '#3F7259', warning: '#855A38', danger: '#9C4A45', tile: '#F1F1F4' },
    dark: { bg: '#1A1A1E', surface: '#232327', text: '#EDEDF1', textMuted: '#9C9CA5', line: '#333339', control: '#73737D', accent: '#C6C8CE', accentSoft: '#34343B', onAccent: '#17181B', success: '#86B7A0', warning: '#CBA37F', danger: '#D99590', tile: '#2D2D33' },
  },
  {
    id: 'forest',
    name: 'Forest',
    light: { bg: '#F3F5F1', surface: '#FFFFFF', text: '#17201B', textMuted: '#5A665F', line: '#DFE5DD', control: '#7A867E', accent: '#1E6B4F', accentSoft: '#E3F0E9', onAccent: '#FFFFFF', success: '#1E6B4F', warning: '#7A5700', danger: '#A93A30', tile: '#EDF1EB' },
    dark: { bg: '#111513', surface: '#1A201C', text: '#E8EEE9', textMuted: '#9AA8A0', line: '#2C352F', control: '#6C7A71', accent: '#6FCBA3', accentSoft: '#1F332A', onAccent: '#0C1F17', success: '#6FCBA3', warning: '#DDB45C', danger: '#F09389', tile: '#242C27' },
  },
  {
    id: 'ink',
    name: 'Ink blue',
    light: { bg: '#F4F5F8', surface: '#FFFFFF', text: '#161A23', textMuted: '#596072', line: '#E1E4EC', control: '#7C8396', accent: '#2B4FA8', accentSoft: '#E7ECF9', onAccent: '#FFFFFF', success: '#2A7248', warning: '#7D5800', danger: '#B3261E', tile: '#EEF0F6' },
    dark: { bg: '#12141B', surface: '#1B1E27', text: '#E9EBF2', textMuted: '#9BA2B5', line: '#2E3341', control: '#6F778C', accent: '#8FACF5', accentSoft: '#242C45', onAccent: '#0E1630', success: '#6CC490', warning: '#E0B34A', danger: '#F2928A', tile: '#262A36' },
  },
  {
    id: 'berry',
    name: 'Berry',
    light: { bg: '#F8F4F5', surface: '#FFFFFF', text: '#221A1D', textMuted: '#6B5C61', line: '#EADFE2', control: '#8C7D82', accent: '#9C2F5B', accentSoft: '#F8E6EE', onAccent: '#FFFFFF', success: '#2A7248', warning: '#7D5800', danger: '#B3261E', tile: '#F3ECEE' },
    dark: { bg: '#171214', surface: '#201A1D', text: '#F0E9EB', textMuted: '#AC9DA2', line: '#37292F', control: '#7D6B72', accent: '#F08BB4', accentSoft: '#3A222D', onAccent: '#2A0A18', success: '#6CC490', warning: '#E0B34A', danger: '#F2928A', tile: '#2B2327' },
  },
  {
    id: 'teal',
    name: 'Teal',
    light: { bg: '#F2F6F6', surface: '#FFFFFF', text: '#13201F', textMuted: '#55676A', line: '#DCE6E6', control: '#748789', accent: '#0E6B75', accentSoft: '#DFF1F2', onAccent: '#FFFFFF', success: '#2A7248', warning: '#7D5800', danger: '#B3261E', tile: '#EBF2F2' },
    dark: { bg: '#0F1516', surface: '#182022', text: '#E6EFEF', textMuted: '#96AAAD', line: '#293537', control: '#67797C', accent: '#5CC8D0', accentSoft: '#1B3336', onAccent: '#05191C', success: '#6CC490', warning: '#E0B34A', danger: '#F2928A', tile: '#222D2F' },
  },
  {
    id: 'plum',
    name: 'Plum',
    light: { bg: '#F6F4F8', surface: '#FFFFFF', text: '#1D1923', textMuted: '#625B6E', line: '#E6E1EC', control: '#847D92', accent: '#6B3FA0', accentSoft: '#EFE8F7', onAccent: '#FFFFFF', success: '#2A7248', warning: '#7D5800', danger: '#B3261E', tile: '#F0EDF4' },
    dark: { bg: '#141219', surface: '#1E1B25', text: '#ECE9F2', textMuted: '#A39DB2', line: '#322D3D', control: '#746D86', accent: '#BC9AF0', accentSoft: '#2F2545', onAccent: '#1B0C33', success: '#6CC490', warning: '#E0B34A', danger: '#F2928A', tile: '#292533' },
  },
  {
    id: 'espresso',
    name: 'Espresso',
    light: { bg: '#F5F1EC', surface: '#FFFFFF', text: '#221B15', textMuted: '#675A4F', line: '#E5DDD3', control: '#877A6E', accent: '#6F4A32', accentSoft: '#F1E7DD', onAccent: '#FFFFFF', success: '#2A7248', warning: '#7D5800', danger: '#B3261E', tile: '#EFE9E2' },
    dark: { bg: '#17120F', surface: '#211B17', text: '#F0E9E2', textMuted: '#AC9E92', line: '#382E27', control: '#7C6D61', accent: '#D9A87E', accentSoft: '#352820', onAccent: '#22140A', success: '#6CC490', warning: '#E0B34A', danger: '#F2928A', tile: '#2C241F' },
  },
  {
    id: 'olive',
    name: 'Olive',
    light: { bg: '#F5F5EE', surface: '#FFFFFF', text: '#1D1F14', textMuted: '#5F6250', line: '#E2E3D5', control: '#7F8270', accent: '#55651A', accentSoft: '#ECF0DA', onAccent: '#FFFFFF', success: '#2A7248', warning: '#7D5800', danger: '#B3261E', tile: '#EEEFE4' },
    dark: { bg: '#13140F', surface: '#1D1F17', text: '#ECEDE2', textMuted: '#A2A591', line: '#31342A', control: '#72766A', accent: '#B5C96A', accentSoft: '#2A3119', onAccent: '#161B04', success: '#6CC490', warning: '#E0B34A', danger: '#F2928A', tile: '#272A20' },
  },
  {
    id: 'mono',
    name: 'Mono',
    light: { bg: '#FFFFFF', surface: '#FFFFFF', text: '#000000', textMuted: '#4A4A4A', line: '#DDDDDD', control: '#767676', accent: '#111111', accentSoft: '#EEEEEE', onAccent: '#FFFFFF', success: '#1F6B3F', warning: '#6E4D00', danger: '#A11D16', tile: '#F2F2F2' },
    dark: { bg: '#000000', surface: '#0E0E0E', text: '#FFFFFF', textMuted: '#BDBDBD', line: '#2B2B2B', control: '#7A7A7A', accent: '#FFFFFF', accentSoft: '#242424', onAccent: '#000000', success: '#7BD6A0', warning: '#F0C35A', danger: '#FF9C94', tile: '#1A1A1A' },
  },
];
