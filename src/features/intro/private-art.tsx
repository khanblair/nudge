import { CheckCheck, Lightbulb, Link, Settings, type LucideIcon } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { Ring, SoftSpot } from '@/components/ui/radial';
import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

import { art } from './art';
import { motion, useMotion } from './motion';
import { Art, Box, Glass } from './parts';

type Chip = { x: number; y: number; from: [number, number]; delay: number; Icon: LucideIcon; label: string };

const CHIPS: Chip[] = [
  { x: 16, y: 46, from: [-50, -30], delay: 0, Icon: CheckCheck, label: 'Posts' },
  { x: 240, y: 72, from: [60, -30], delay: 150, Icon: Lightbulb, label: 'Ideas' },
  { x: 12, y: 296, from: [-50, 30], delay: 300, Icon: Link, label: 'Links' },
  { x: 226, y: 318, from: [60, 30], delay: 450, Icon: Settings, label: 'Settings' },
];

function DataChip({ chip }: { chip: Chip }) {
  const { colors, type } = useTheme();
  const styles = useStyles(makeStyles);
  const move = useMotion();
  return (
    <Box x={chip.x} y={chip.y} w={132} h={44}>
      <Animated.View style={[styles.start, move(motion.flyin(chip.from[0], chip.from[1], chip.delay))]}>
        <Glass style={styles.chip}>
          <chip.Icon size={18} strokeWidth={1.75} color={colors.accent} />
          <Text allowFontScaling={false} style={[type.button, { color: colors.text }]}>{chip.label}</Text>
        </Glass>
      </Animated.View>
    </Box>
  );
}

function Lock() {
  const { isDark } = useTheme();
  const move = useMotion();
  const full = { width: 280, height: 280 };
  return (
    <Box x={40} y={42} w={280} h={280}>
      <Animated.View style={[full, { transformOrigin: '50% 80%' }, move(motion.squash)]}>
        <Animated.View style={[full, move(motion.shackle)]}>
          <Art source={art.shackle} size={280} />
        </Animated.View>
        <View style={StyleSheet.absoluteFill}>
          <Art source={(isDark ? art.dark : art.light).lockBody} size={280} />
        </View>
      </Animated.View>
    </Box>
  );
}

export function PrivateArt() {
  const { colors } = useTheme();
  const styles = useStyles(makeStyles);
  const move = useMotion();
  return (
    <>
      <Box x={68} y={78} w={224} h={224}>
        <Animated.View style={move(motion.glow(4000))}>
          <View style={[styles.disc, { backgroundColor: colors.accent }]} />
        </Animated.View>
      </Box>
      <Box x={30} y={40} w={300} h={300} style={{ opacity: 0.38 }}>
        <Ring size={300} width={1.5} color={colors.accent} dashed />
      </Box>
      <Box x={100} y={304} w={160} h={26}>
        <SoftSpot color="#140A04" opacity={colors.shade} style={{ width: 160, height: 26 }} />
      </Box>
      <Lock />
      {CHIPS.map((chip) => (
        <DataChip key={chip.label} chip={chip} />
      ))}
    </>
  );
}

const makeStyles = ({ radius }: Theme) =>
  ({
    start: { alignItems: 'flex-start' },
    chip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      height: 42,
      paddingHorizontal: 14,
      borderRadius: radius.full,
    },
    // Accent at 7 percent; the glow animates the wrapper so the two multiply.
    disc: { width: 224, height: 224, borderRadius: radius.full, opacity: 0.07 },
  }) as const;
