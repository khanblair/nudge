import { GripVertical } from 'lucide-react-native';
import { useMemo, useState, type Dispatch, type SetStateAction } from 'react';
import { PanResponder, Text, View } from 'react-native';

import { NumberStepper } from '@/components/ui/number-stepper';
import { Switch } from '@/components/ui/switch';
import { getPlatforms, savePlatforms } from '@/data/progress-repo';
import { moved } from '@/domain/preferences';
import { MAX_TARGET, MIN_TARGET, platformName, type PlatformChoice } from '@/domain/setup';
import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

import { attempt } from './save';

type Drag = { index: number; dy: number } | null;

const movePlatform = (from: number, to: number) => attempt(() => savePlatforms(moved(getPlatforms(), from, to)));

type HandleProps = { index: number; height: number; name: string; setDrag: Dispatch<SetStateAction<Drag>> };

/** The grip that drags a row. Screen readers move the row with actions instead. */
function Handle({ index, height, name, setDrag }: HandleProps) {
  const { colors } = useTheme();
  const styles = useStyles(makeStyles);
  // Every input stays the same while a finger is down, so the gesture is not restarted.
  const pan = useMemo(() => makePan(index, height, setDrag), [index, height, setDrag]);
  return (
    <View
      {...pan.panHandlers}
      accessible
      accessibilityLabel={`Reorder ${name}`}
      accessibilityActions={[{ name: 'increment', label: 'Move up' }, { name: 'decrement', label: 'Move down' }]}
      onAccessibilityAction={(e) => movePlatform(index, index + (e.nativeEvent.actionName === 'increment' ? -1 : 1))}
      style={styles.handle}>
      <GripVertical size={18} strokeWidth={1.75} color={colors.textMuted} />
    </View>
  );
}

function makePan(index: number, height: number, setDrag: Dispatch<SetStateAction<Drag>>) {
  return PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: () => setDrag({ index, dy: 0 }),
    onPanResponderMove: (_, g) => setDrag({ index, dy: g.dy }),
    onPanResponderRelease: (_, g) => {
      setDrag(null);
      const rows = Math.round(g.dy / height);
      if (rows !== 0) movePlatform(index, index + rows);
    },
    onPanResponderTerminate: () => setDrag(null),
  });
}

/** How far a row shifts to make room for the one being dragged. */
function shift(index: number, drag: Drag, height: number): number {
  if (!drag) return 0;
  if (index === drag.index) return drag.dy;
  const target = drag.index + Math.round(drag.dy / height);
  if (index > drag.index && index <= target) return -height;
  if (index < drag.index && index >= target) return height;
  return 0;
}

type Props = { platforms: PlatformChoice[]; onChange: (platforms: PlatformChoice[]) => void };

/** Order, weekly target and on or off for each platform, frame 8.2. */
export function PlatformEditor({ platforms, onChange }: Props) {
  const { colors, type } = useTheme();
  const styles = useStyles(makeStyles);
  const [drag, setDrag] = useState<Drag>(null);
  const [height, setHeight] = useState(60);
  const change = (id: PlatformChoice['id'], patch: Partial<PlatformChoice>) =>
    onChange(platforms.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.line }]}>
      {platforms.map((p, index) => {
        const name = platformName(p.id);
        return (
          <View
            key={p.id}
            onLayout={index === 0 ? (e) => setHeight(e.nativeEvent.layout.height) : undefined}
            style={[
              styles.row,
              { backgroundColor: colors.surface, borderColor: colors.line, borderTopWidth: index > 0 ? 1 : 0 },
              { transform: [{ translateY: shift(index, drag, height) }] },
              drag?.index === index && styles.lifted,
            ]}>
            <Handle index={index} height={height} name={name} setDrag={setDrag} />
            <Text numberOfLines={1} style={[type.body, styles.name, { color: colors.text }]}>
              {name}
            </Text>
            <NumberStepper
              value={p.target}
              min={MIN_TARGET}
              max={MAX_TARGET}
              label={name}
              onChange={(target) => change(p.id, { target })}
            />
            <Switch value={p.enabled} onChange={(enabled) => change(p.id, { enabled })} label={name} />
          </View>
        );
      })}
    </View>
  );
}

const makeStyles = ({ v, radius, space, touch }: Theme) => ({
  card: { marginHorizontal: space.s4, borderWidth: 1, borderRadius: radius.card },
  row: {
    minHeight: Math.max(touch, v(60)),
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s2,
    paddingRight: space.s3,
    borderRadius: radius.tile,
  },
  lifted: { zIndex: 1, boxShadow: '0px 6px 18px rgba(0,0,0,0.18)' },
  handle: { width: 36, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center', paddingLeft: space.s2 },
  name: { flex: 1 },
}) as const;
