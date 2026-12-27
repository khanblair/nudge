import { useState, type ComponentType } from 'react';
import { Text, View } from 'react-native';

import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

import { IdeasArt } from './ideas-art';
import { PrivateArt } from './private-art';
import { RemindersArt } from './reminders-art';
import { StreakArt } from './streak-art';

export type Slide = { Art: ComponentType; title: string; body: string };

export const SLIDES: Slide[] = [
  {
    Art: RemindersArt,
    title: 'Never miss\nyour week',
    body: 'Nudge tells you what is still to post, while there is time.',
  },
  {
    Art: IdeasArt,
    title: 'Always have\nsomething to post',
    body: 'Ideas for your topics, ready when you are. Use one with a tap.',
  },
  {
    Art: StreakArt,
    title: 'Watch your\nstreak grow',
    body: 'Log a post with one tap and see your weeks add up.',
  },
  {
    Art: PrivateArt,
    title: 'It stays on\nyour phone',
    body: 'No account and no Nudge server. AI ideas, if you turn them on, use your own key.',
  },
];

const ART_WIDTH = 360;
const ART_HEIGHT = 410;

type Props = { slide: Slide; width: number; active: boolean };

/** One intro page: artwork that shrinks to fit, then the headline and one line. */
export function SlidePage({ slide, width, active }: Props) {
  const { colors, type } = useTheme();
  const styles = useStyles(makeStyles);
  const [pageHeight, setPageHeight] = useState(0);
  const [textHeight, setTextHeight] = useState(0);
  const room = pageHeight && textHeight ? pageHeight - textHeight - 16 : ART_HEIGHT;
  const scale = Math.max(0.5, Math.min(1, width / ART_WIDTH, room / ART_HEIGHT));
  return (
    <View style={[styles.page, { width }]} onLayout={(e) => setPageHeight(e.nativeEvent.layout.height)}>
      <View style={styles.spaceTop} />
      <View style={{ height: ART_HEIGHT * scale, width }}>
        {/* Mounted only when shown, so entrances play on arrival. */}
        {active && (
          <View
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={[styles.stage, { left: (width - ART_WIDTH) / 2, transform: [{ scale }] }]}>
            <slide.Art />
          </View>
        )}
      </View>
      <View style={styles.text} onLayout={(e) => setTextHeight(e.nativeEvent.layout.height)}>
        <Text accessibilityRole="header" style={[styles.title, { color: colors.text }]}>
          {slide.title}
        </Text>
        <Text style={[type.body, styles.body, { color: colors.textMuted }]}>{slide.body}</Text>
      </View>
      <View style={styles.spaceBottom} />
    </View>
  );
}

const makeStyles = ({ font }: Theme) =>
  ({
    page: { alignItems: 'center' },
    spaceTop: { flexGrow: 1 },
    stage: { position: 'absolute', top: 0, width: ART_WIDTH, height: ART_HEIGHT, transformOrigin: 'top' },
    text: { marginTop: 4, paddingHorizontal: 16, alignItems: 'center' },
    title: { fontFamily: font.bold, fontSize: 34, lineHeight: 41, letterSpacing: -0.85, textAlign: 'center' },
    body: { marginTop: 10, maxWidth: 310, textAlign: 'center' },
    spaceBottom: { flexGrow: 1, minHeight: 12 },
  }) as const;
