import { AtkinsonHyperlegible_400Regular } from '@expo-google-fonts/atkinson-hyperlegible/400Regular';
import { AtkinsonHyperlegible_700Bold } from '@expo-google-fonts/atkinson-hyperlegible/700Bold';
import { BricolageGrotesque_400Regular } from '@expo-google-fonts/bricolage-grotesque/400Regular';
import { BricolageGrotesque_600SemiBold } from '@expo-google-fonts/bricolage-grotesque/600SemiBold';
import { BricolageGrotesque_700Bold } from '@expo-google-fonts/bricolage-grotesque/700Bold';
import { DMSans_400Regular } from '@expo-google-fonts/dm-sans/400Regular';
import { DMSans_600SemiBold } from '@expo-google-fonts/dm-sans/600SemiBold';
import { DMSans_700Bold } from '@expo-google-fonts/dm-sans/700Bold';
import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { JetBrainsMono_400Regular } from '@expo-google-fonts/jetbrains-mono/400Regular';
import { JetBrainsMono_600SemiBold } from '@expo-google-fonts/jetbrains-mono/600SemiBold';
import { JetBrainsMono_700Bold } from '@expo-google-fonts/jetbrains-mono/700Bold';
import { Lora_400Regular } from '@expo-google-fonts/lora/400Regular';
import { Lora_600SemiBold } from '@expo-google-fonts/lora/600SemiBold';
import { Lora_700Bold } from '@expo-google-fonts/lora/700Bold';
import { Manrope_400Regular } from '@expo-google-fonts/manrope/400Regular';
import { Manrope_600SemiBold } from '@expo-google-fonts/manrope/600SemiBold';
import { Manrope_700Bold } from '@expo-google-fonts/manrope/700Bold';
import { Nunito_400Regular } from '@expo-google-fonts/nunito/400Regular';
import { Nunito_600SemiBold } from '@expo-google-fonts/nunito/600SemiBold';
import { Nunito_700Bold } from '@expo-google-fonts/nunito/700Bold';
import { SpaceGrotesk_400Regular } from '@expo-google-fonts/space-grotesk/400Regular';
import { SpaceGrotesk_600SemiBold } from '@expo-google-fonts/space-grotesk/600SemiBold';
import { SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk/700Bold';
import * as Font from 'expo-font';
import type { TextStyle } from 'react-native';

import type { AppFont, TitleFont } from '@/domain/appearance';

type Weight = 'regular' | 'semibold' | 'bold';
export type FontSet = Record<Weight, TextStyle>;

type Files = Record<string, number>;

/** Family name, file and weight. Atkinson ships no semibold, so it uses bold for it. */
const FAMILIES: Record<Exclude<AppFont, 'phone'>, { names: Record<Weight, string>; files: Files }> = {
  inter: family('Inter', { Inter_400Regular, Inter_600SemiBold, Inter_700Bold }),
  'dm-sans': family('DMSans', { DMSans_400Regular, DMSans_600SemiBold, DMSans_700Bold }),
  manrope: family('Manrope', { Manrope_400Regular, Manrope_600SemiBold, Manrope_700Bold }),
  nunito: family('Nunito', { Nunito_400Regular, Nunito_600SemiBold, Nunito_700Bold }),
  'space-grotesk': family('SpaceGrotesk', { SpaceGrotesk_400Regular, SpaceGrotesk_600SemiBold, SpaceGrotesk_700Bold }),
  bricolage: family('BricolageGrotesque', {
    BricolageGrotesque_400Regular,
    BricolageGrotesque_600SemiBold,
    BricolageGrotesque_700Bold,
  }),
  lora: family('Lora', { Lora_400Regular, Lora_600SemiBold, Lora_700Bold }),
  atkinson: family('AtkinsonHyperlegible', { AtkinsonHyperlegible_400Regular, AtkinsonHyperlegible_700Bold }),
  jetbrains: family('JetBrainsMono', { JetBrainsMono_400Regular, JetBrainsMono_600SemiBold, JetBrainsMono_700Bold }),
};

function family(prefix: string, files: Files) {
  const semibold = `${prefix}_600SemiBold`;
  const names = {
    regular: `${prefix}_400Regular`,
    semibold: semibold in files ? semibold : `${prefix}_700Bold`,
    bold: `${prefix}_700Bold`,
  };
  return { names, files };
}

const PHONE: FontSet = { regular: { fontWeight: '400' }, semibold: { fontWeight: '600' }, bold: { fontWeight: '700' } };

export function fontSet(font: AppFont): FontSet {
  if (font === 'phone') return PHONE;
  const { names } = FAMILIES[font];
  return {
    regular: { fontFamily: names.regular },
    semibold: { fontFamily: names.semibold },
    bold: { fontFamily: names.bold },
  };
}

const load = (font: AppFont) => (font === 'phone' ? Promise.resolve() : Font.loadAsync(FAMILIES[font].files));

/** Only the chosen fonts are loaded at start. */
export async function loadFonts(appFont: AppFont, titleFont: TitleFont) {
  await Promise.all([load(appFont), titleFont === 'bricolage' ? load('bricolage') : Promise.resolve()]);
}

/** For the picker, which draws each name in its own font. */
export const loadAllFonts = () => Promise.all(Object.values(FAMILIES).map(({ files }) => Font.loadAsync(files)));
