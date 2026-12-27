import { Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { Mark } from '@/components/ui/mark';
import { SoftSpot } from '@/components/ui/radial';
import { PALETTES } from '@/theme/palettes';
import { gold } from '@/theme/tokens';
import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

import { art } from './art';
import { motion, useMotion } from './motion';
import { Art, Box, Glass } from './parts';

function Waves({ x, mirrored }: { x: number; mirrored?: boolean }) {
  const { colors } = useTheme();
  const move = useMotion();
  return (
    <Box x={x} y={74} w={34} h={96}>
      <Animated.View style={move(motion.waves)}>
        <Svg
          width={34}
          height={96}
          fill="none"
          stroke={colors.accent}
          strokeWidth={4}
          strokeLinecap="round"
          style={{ transform: [{ scaleX: mirrored ? -1 : 1 }] }}>
          <Path d="M24 14C12 30 12 66 24 82" />
          <Path d="M11 4C-3 28-3 68 11 92" opacity={0.5} />
        </Svg>
      </Animated.View>
    </Box>
  );
}

function Bell() {
  const { isDark } = useTheme();
  const move = useMotion();
  const set = isDark ? art.dark : art.light;
  const full = { width: 270, height: 270 };
  return (
    <Box x={45} y={4} w={270} h={270}>
      <Animated.View style={[full, { transformOrigin: '50% 10%' }, move(motion.swing)]}>
        <Animated.View style={[full, move(motion.clap)]}>
          <Art source={art.clapper} size={270} />
        </Animated.View>
        <Art source={set.bell} size={270} />
      </Animated.View>
    </Box>
  );
}

function Reminder() {
  const { colors, type } = useTheme();
  const styles = useStyles(makeStyles);
  const move = useMotion();
  const text = { color: colors.text };
  return (
    <Box x={20} y={288} w={320} h={96}>
      <Animated.View style={move(motion.drop)}>
        <Glass style={styles.card}>
          <View style={styles.tile}>
            <Mark size={31} color="#FFFFFF" dot={gold} />
          </View>
          <View style={styles.body}>
            <View style={styles.row}>
              <Text allowFontScaling={false} style={[styles.name, text]}>Nudge</Text>
              <Text allowFontScaling={false} style={[type.footnote, { color: colors.textMuted }]}>09:00</Text>
            </View>
            <Text allowFontScaling={false} style={[type.subheadline, text, styles.message]}>
              LinkedIn: 2 left, 4 days to go. An idea is ready.
            </Text>
          </View>
        </Glass>
      </Animated.View>
    </Box>
  );
}

export function RemindersArt() {
  const { colors } = useTheme();
  const { isDark } = useTheme();
  const styles = useStyles(makeStyles);
  const move = useMotion();
  return (
    <>
      <Box x={100} y={252} w={160} h={26}>
        <Animated.View style={move(motion.shade(4800))}>
          <SoftSpot color="#140A04" opacity={colors.shade} style={{ width: 160, height: 26 }} />
        </Animated.View>
      </Box>
      <Waves x={30} />
      <Waves x={296} mirrored />
      <Bell />
      <Box x={226} y={40} w={60} h={60}>
        <Animated.View style={[styles.badge, move(motion.pop)]}>
          <Art source={(isDark ? art.dark : art.light).badge} size={60} />
          <Text allowFontScaling={false} style={styles.count}>2</Text>
        </Animated.View>
      </Box>
      <Reminder />
    </>
  );
}

const makeStyles = ({ font }: Theme) =>
  ({
    card: { flexDirection: 'row', gap: 12, padding: 14, borderRadius: 20 },
    // The app tile keeps the brand colour in both themes.
    tile: {
      width: 40,
      height: 40,
      borderRadius: 10,
      backgroundColor: PALETTES[0].light.accent,
      alignItems: 'center',
      justifyContent: 'center',
    },
    body: { flex: 1 },
    row: { flexDirection: 'row', justifyContent: 'space-between' },
    name: { ...font.semibold, fontSize: 13, lineHeight: 18 },
    message: { marginTop: 2 },
    badge: { width: 60, height: 60, alignItems: 'center', justifyContent: 'center' },
    count: { ...font.bold, fontSize: 24, color: '#FFFFFF' },
  }) as const;
