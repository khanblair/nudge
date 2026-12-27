import { Briefcase, MessageSquareText, SquarePlay, type LucideIcon } from 'lucide-react-native';
import { Text, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { SoftSpot } from '@/components/ui/radial';
import { gold } from '@/theme/tokens';
import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

import { art } from './art';
import { motion, useMotion } from './motion';
import { Art, Box, Glass, Sparkle } from './parts';

type Card = {
  x: number;
  y: number;
  width: number;
  tilt: string;
  drift: [number, number];
  Icon: LucideIcon;
  platform: string;
  format: string;
  hook: string;
};

const CARDS: Card[] = [
  { x: 12, y: 12, width: 172, tilt: '-5deg', drift: [4800, -600], Icon: Briefcase,
    platform: 'LinkedIn', format: 'text post', hook: 'Test your reminders with battery saver on' },
  { x: 174, y: 232, width: 176, tilt: '4deg', drift: [5400, -2200], Icon: SquarePlay,
    platform: 'YouTube', format: 'short video', hook: 'One Expo screen from a blank file' },
  { x: 14, y: 320, width: 190, tilt: '-3deg', drift: [4400, -3400], Icon: MessageSquareText,
    platform: 'X', format: 'thread', hook: 'Why your list re-renders every row' },
];

const SPARKLES = [
  { x: 262, y: 50, size: 26, delay: 0, warm: true },
  { x: 56, y: 176, size: 18, delay: -900, warm: false },
  { x: 302, y: 138, size: 14, delay: -1600, warm: true },
  { x: 250, y: 344, size: 20, delay: -400, warm: false },
];

function IdeaCard({ card }: { card: Card }) {
  const { colors, type } = useTheme();
  const styles = useStyles(makeStyles);
  const move = useMotion();
  return (
    <Box x={card.x} y={card.y} w={card.width} h={90}>
      <Animated.View style={move(motion.float(card.drift[0], card.drift[1]))}>
        <Glass style={{ ...styles.card, transform: [{ rotate: card.tilt }] }}>
          <View style={styles.row}>
            <card.Icon size={14} strokeWidth={1.75} color={colors.accent} />
            <Text allowFontScaling={false} style={[styles.platform, { color: colors.text }]}>{card.platform}</Text>
            <Text allowFontScaling={false} style={[type.caption, { color: colors.textMuted }]}>{card.format}</Text>
          </View>
          <Text allowFontScaling={false} style={[styles.hook, { color: colors.text }]}>{card.hook}</Text>
        </Glass>
      </Animated.View>
    </Box>
  );
}

export function IdeasArt() {
  const { colors, isDark } = useTheme();
  const move = useMotion();
  return (
    <>
      <Box x={60} y={56} w={240} h={240}>
        <Animated.View style={move(motion.glow(3200))}>
          <SoftSpot color="#FFBE3C" opacity={isDark ? 0.34 : 0.55} style={{ width: 240, height: 240 }} />
        </Animated.View>
      </Box>
      <Box x={112} y={306} w={136} h={26}>
        <Animated.View style={move(motion.shade(4800))}>
          <SoftSpot color="#140A04" opacity={colors.shade} style={{ width: 136, height: 26 }} />
        </Animated.View>
      </Box>
      <Box x={50} y={52} w={260} h={260}>
        <Animated.View style={move(motion.float())}>
          <Art source={(isDark ? art.dark : art.light).bulb} size={260} />
        </Animated.View>
      </Box>
      {SPARKLES.map((s) => (
        <Box key={s.x} x={s.x} y={s.y} w={s.size} h={s.size}>
          <Animated.View style={move(motion.twinkle(s.delay))}>
            <Sparkle size={s.size} color={s.warm ? gold : colors.accent} />
          </Animated.View>
        </Box>
      ))}
      {CARDS.map((card) => (
        <IdeaCard key={card.platform} card={card} />
      ))}
    </>
  );
}

const makeStyles = ({ font }: Theme) =>
  ({
    card: { paddingVertical: 10, paddingHorizontal: 12, borderRadius: 16 },
    row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    platform: { fontFamily: font.semibold, fontSize: 12, lineHeight: 16 },
    hook: { marginTop: 4, fontFamily: font.semibold, fontSize: 13, lineHeight: 17 },
  }) as const;
