import { useEffect, useRef, useState } from 'react';
import {
  BackHandler,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { TintBackdrop } from '@/components/ui/radial';
import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

import { SlidePage, SLIDES } from './slides';

function usePager(width: number) {
  const [index, setIndex] = useState(0);
  const scroll = useRef<ScrollViewInstance>(null);
  const go = (next: number) => {
    setIndex(next);
    scroll.current?.scrollTo({ x: next * width, animated: true });
  };
  const shownWidth = useRef(width);
  useEffect(() => {
    if (shownWidth.current === width) return;
    shownWidth.current = width;
    scroll.current?.scrollTo({ x: index * width, animated: false });
  }, [index, width]);
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (index === 0) return false;
      setIndex(index - 1);
      scroll.current?.scrollTo({ x: (index - 1) * width, animated: true });
      return true;
    });
    return () => sub.remove();
  }, [index, width]);
  return { index, setIndex, scroll, go };
}

function Dots({ index }: { index: number }) {
  const { colors } = useTheme();
  const styles = useStyles(makeStyles);
  return (
    <View style={styles.dots} accessibilityLabel={`Page ${index + 1} of ${SLIDES.length}`}>
      {SLIDES.map((slide, i) => (
        <View
          key={slide.title}
          style={[styles.dot, i === index && styles.dotOn, { backgroundColor: i === index ? colors.accent : colors.control }]}
        />
      ))}
    </View>
  );
}

/** Frames I.1 to I.4. */
export function SlidePager({ onDone }: { onDone: () => void }) {
  const { colors, space, type } = useTheme();
  const styles = useStyles(makeStyles);
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { index, setIndex, scroll, go } = usePager(width);
  const last = index === SLIDES.length - 1;
  return (
    <View style={[styles.screen, { backgroundColor: colors.bg, paddingTop: insets.top }]}>
      <TintBackdrop tint={colors.introTint} base={colors.bg} width={width} height={height} centerY={insets.top + 260} />
      <View style={styles.skipRow}>
        {!last && (
          <Pressable accessibilityRole="button" onPress={onDone} style={styles.skip}>
            <Text style={[type.body, { color: colors.accent }]}>Skip</Text>
          </Pressable>
        )}
      </View>
      <ScrollView
        ref={scroll}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}>
        {SLIDES.map((slide, i) => (
          <SlidePage key={slide.title} slide={slide} width={width} active={i === index} />
        ))}
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: Math.max(40, insets.bottom + space.s4) }]}>
        <Dots index={index} />
        <Button label={last ? 'Set up Nudge' : 'Next'} onPress={() => (last ? onDone() : go(index + 1))} />
      </View>
    </View>
  );
}

const makeStyles = ({ space, touch }: Theme) =>
  ({
    screen: { flex: 1 },
    skipRow: { height: 44, flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: space.s1 },
    skip: { minHeight: touch, minWidth: touch, paddingHorizontal: space.s4, justifyContent: 'center' },
    footer: { paddingHorizontal: space.s4, gap: space.s6 },
    dots: { flexDirection: 'row', justifyContent: 'center', gap: 6 },
    dot: { width: 8, height: 8, borderRadius: 4 },
    dotOn: { width: 22 },
  }) as const;
