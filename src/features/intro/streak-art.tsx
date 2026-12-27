import { Text, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { SoftSpot } from '@/components/ui/radial';
import { gold } from '@/theme/tokens';
import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

import { art } from './art';
import { motion, useMotion } from './motion';
import { Art, Box, Glass, Sparkle } from './parts';

const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const DONE = 5;

const SPARKLES = [
  { x: 84, y: 60, size: 16, delay: -300, warm: true },
  { x: 266, y: 44, size: 22, delay: -1100, warm: true },
  { x: 284, y: 160, size: 14, delay: -1900, warm: false },
];

function WeekCard() {
  const { colors, isDark, type } = useTheme();
  const styles = useStyles(makeStyles);
  const move = useMotion();
  const set = isDark ? art.dark : art.light;
  return (
    <Box x={14} y={246} w={332} h={150}>
      <Glass style={styles.card}>
        <View style={styles.head}>
          <Text allowFontScaling={false} style={[type.title, { color: colors.text }]}>2 weeks streak</Text>
          <Text allowFontScaling={false} style={[styles.passed, { color: colors.success }]}>This week passed</Text>
        </View>
        <View style={styles.week}>
          {DAYS.map((day, i) => (
            <View key={i} style={styles.day}>
              <Text allowFontScaling={false} style={[styles.letter, { color: colors.textMuted }]}>{day}</Text>
              <Animated.View style={[styles.coin, move(motion.coin(i * 160))]}>
                <Art source={i < DONE ? set.dayDone : set.dayOpen} size={40} />
              </Animated.View>
            </View>
          ))}
        </View>
      </Glass>
    </Box>
  );
}

export function StreakArt() {
  const { colors, isDark } = useTheme();
  const styles = useStyles(makeStyles);
  const move = useMotion();
  return (
    <>
      <Box x={68} y={14} w={224} h={224}>
        <Animated.View style={move(motion.glow(2600))}>
          <SoftSpot color="#FF9632" opacity={0.3} style={{ width: 224, height: 224 }} />
        </Animated.View>
      </Box>
      <Box x={116} y={214} w={128} h={26}>
        <Animated.View style={move(motion.shade(2200))}>
          <SoftSpot color="#140A04" opacity={colors.shade} style={{ width: 128, height: 26 }} />
        </Animated.View>
      </Box>
      <Box x={50} y={-8} w={260} h={260}>
        <Animated.View style={[styles.flame, move(motion.flicker)]}>
          <Art source={(isDark ? art.dark : art.light).flame} size={260} />
        </Animated.View>
      </Box>
      {SPARKLES.map((s) => (
        <Box key={s.x} x={s.x} y={s.y} w={s.size} h={s.size}>
          <Animated.View style={move(motion.twinkle(s.delay))}>
            <Sparkle size={s.size} color={s.warm ? gold : colors.accent} />
          </Animated.View>
        </Box>
      ))}
      <WeekCard />
    </>
  );
}

const makeStyles = ({ font }: Theme) =>
  ({
    flame: { width: 260, height: 260, transformOrigin: '50% 84%' },
    card: { paddingTop: 16, paddingHorizontal: 14, paddingBottom: 18, borderRadius: 22 },
    head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12 },
    passed: { fontFamily: font.semibold, fontSize: 13, lineHeight: 18 },
    week: { flexDirection: 'row', justifyContent: 'space-between' },
    day: { alignItems: 'center', gap: 2 },
    letter: { fontFamily: font.semibold, fontSize: 12, lineHeight: 16 },
    coin: { width: 40, height: 40 },
  }) as const;
