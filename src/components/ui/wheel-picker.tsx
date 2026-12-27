import { useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';

import { useTheme } from '@/theme/use-theme';

export const ROW = 36;
export const WHEEL_HEIGHT = ROW * 5;

type ScrollEvent = NativeSyntheticEvent<NativeScrollEvent>;

type Props = {
  items: string[];
  index: number;
  label: string;
  onChange: (index: number) => void;
  /** A looping list wraps like an iOS time wheel: 55 sits above 00. Dates do not loop. */
  loop?: boolean;
  width?: number;
};

const LOOP_COPIES = 5;

function useWheel({ items, index, onChange, copies }: Omit<Props, 'label' | 'loop' | 'width'> & { copies: number }) {
  const scroll = useRef<ScrollViewInstance>(null);
  const home = items.length * Math.floor(copies / 2);
  const [position, setPosition] = useState(home + index);
  const last = items.length * copies - 1;
  const clamp = (i: number) => Math.min(last, Math.max(0, i));
  const jump = (to: number, animated: boolean) => scroll.current?.scrollTo({ y: to * ROW, animated });
  const rowAt = (event: ScrollEvent) => clamp(Math.round(event.nativeEvent.contentOffset.y / ROW));
  const onScroll = (event: ScrollEvent) => {
    const next = rowAt(event);
    if (next === position) return;
    setPosition(next);
    onChange(next % items.length);
  };
  // Once at rest, move back to the middle copy so the ends are never reached.
  const onRest = (event: ScrollEvent) => {
    const middle = home + (rowAt(event) % items.length);
    if (middle === rowAt(event)) return;
    setPosition(middle);
    jump(middle, false);
  };
  return { scroll, position, onScroll, onRest, go: (to: number) => jump(clamp(to), true) };
}

export function WheelPicker({ items, index, label, onChange, loop = true, width = 72 }: Props) {
  const copies = loop ? LOOP_COPIES : 1;
  const { colors, font } = useTheme();
  // Look by distance from the centre row: selected, near, far.
  const LOOKS = [
    { fontSize: 22, opacity: 1, fontFamily: font.semibold },
    { fontSize: 19, opacity: 0.7, fontFamily: font.regular },
    { fontSize: 17, opacity: 0.45, fontFamily: font.regular },
  ];
  const { scroll, position, onScroll, onRest, go } = useWheel({ items, index, onChange, copies });
  const rows = Array.from({ length: items.length * copies }, (_, i) => items[i % items.length]);
  return (
    <ScrollView
      ref={scroll}
      style={[styles.wheel, { width }]}
      contentContainerStyle={styles.pad}
      // contentOffset is ignored until the content has a size on Android.
      onContentSizeChange={() => scroll.current?.scrollTo({ y: position * ROW, animated: false })}
      snapToInterval={ROW}
      decelerationRate="fast"
      showsVerticalScrollIndicator={false}
      nestedScrollEnabled
      scrollEventThrottle={16}
      onScroll={onScroll}
      onMomentumScrollEnd={onRest}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ text: items[index] }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => go(position + (e.nativeEvent.actionName === 'increment' ? 1 : -1))}>
      {rows.map((item, i) => {
        const look = LOOKS[Math.min(2, Math.abs(i - position))];
        return (
          <Pressable key={i} onPress={() => go(i)}>
            <Text style={[styles.row, look, { color: colors.text }]}>{item}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wheel: { height: WHEEL_HEIGHT, flexGrow: 0 },
  pad: { paddingVertical: ROW * 2 },
  row: {
    height: ROW,
    lineHeight: ROW,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
});
