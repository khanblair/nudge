import { useEffect } from 'react';
import { Text, useWindowDimensions, View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Ring, SoftSpot, TintBackdrop } from '@/components/ui/radial';
import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

import { art } from './art';
import { motion, useMotion } from './motion';
import { Art, Box } from './parts';

const STAGE_HEIGHT = 560;
const RIPPLES = [600, 1800, 3000];

function Logo() {
  const { colors } = useTheme();
  const styles = useStyles(makeStyles);
  const move = useMotion();
  return (
    <>
      {RIPPLES.map((delay) => (
        <Box key={delay} x={90} y={200} w={180} h={180}>
          <Animated.View style={[styles.hidden, move(motion.ripple(delay))]}>
            <Ring size={180} width={2} color={colors.accent} />
          </Animated.View>
        </Box>
      ))}
      <Box x={70} y={168} w={220} h={220}>
        <Animated.View style={[styles.logo, move(motion.tilein)]}>
          <View style={styles.bleed}>
            <Art source={art.logo} size={260} />
          </View>
        </Animated.View>
      </Box>
      <Box x={100} y={396} w={160} h={30}>
        <SoftSpot color="#140A04" opacity={colors.shade} style={{ width: 160, height: 30 }} />
      </Box>
    </>
  );
}

/** Frame I.0: shown once, on first launch. */
export function Splash({ onDone }: { onDone: () => void }) {
  const { colors, type } = useTheme();
  const styles = useStyles(makeStyles);
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const move = useMotion();
  const scale = Math.min(1, (height - insets.top) / STAGE_HEIGHT);

  useEffect(() => {
    const timer = setTimeout(onDone, reduced ? 900 : 1700);
    return () => clearTimeout(timer);
  }, [onDone, reduced]);

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <TintBackdrop tint={colors.introTint} base={colors.bg} width={width} height={height} centerY={insets.top + 280} />
      <View style={[styles.stage, { marginTop: insets.top, transform: [{ scale }] }]}>
        <Logo />
        <Box x={0} y={438} w={360} h={60}>
          <Animated.View style={move(motion.rise())}>
            <Text style={[styles.name, { color: colors.text }]}>Nudge</Text>
          </Animated.View>
        </Box>
        <Box x={0} y={500} w={360} h={30}>
          <Animated.View style={move(motion.rise(250))}>
            <Text style={[type.body, styles.tagline, { color: colors.textMuted }]}>
              Post on time, every week.
            </Text>
          </Animated.View>
        </Box>
      </View>
    </View>
  );
}

const makeStyles = ({ font }: Theme) =>
  ({
    screen: { flex: 1 },
    stage: { width: 360, height: STAGE_HEIGHT, alignSelf: 'center', transformOrigin: 'top' },
    hidden: { opacity: 0 },
    logo: { width: 220, height: 220 },
    bleed: { position: 'absolute', left: -20, top: -20, width: 260, height: 260 },
    name: { fontFamily: font.bold, fontSize: 48, lineHeight: 56, letterSpacing: -1.7, textAlign: 'center' },
    tagline: { textAlign: 'center' },
  }) as const;
