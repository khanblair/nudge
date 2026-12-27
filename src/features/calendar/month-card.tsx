import { format, parseISO } from 'date-fns';
import { Check, ChevronLeft, ChevronRight, X } from 'lucide-react-native';
import { useMemo } from 'react';
import { PanResponder, Pressable, Text, View } from 'react-native';

import type { CalendarLook } from '@/domain/calendar';
import type { LocalDate } from '@/domain/week';
import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

export type CalendarCell = { date: LocalDate; look: CalendarLook; today: boolean };

const LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const SAID: Record<CalendarLook, string> = { posted: ', posted', missed: ', missed', upcoming: '', plain: '' };
const SWIPE = 48;

function Day({ cell, selected, onPress }: { cell: CalendarCell; selected: boolean; onPress: () => void }) {
  const { colors, font, type } = useTheme();
  const styles = useStyles(makeStyles);
  const day = parseISO(cell.date);
  const filled = cell.look === 'posted' || cell.look === 'missed';
  const Mark = cell.look === 'posted' ? Check : X;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={`${format(day, 'EEEE d MMMM')}${SAID[cell.look]}${cell.today ? ', today' : ''}`}
      onPress={onPress}
      style={styles.cell}>
      <View
        style={[
          styles.circle,
          filled && { backgroundColor: cell.look === 'posted' ? colors.success : colors.danger },
          cell.look === 'upcoming' && { borderWidth: 1, borderColor: colors.control },
          cell.today && { borderWidth: 2, borderColor: colors.accent },
          selected && { boxShadow: `0px 0px 0px 2px ${colors.surface}, 0px 0px 0px 4px ${colors.accent}` },
        ]}>
        <Text
          maxFontSizeMultiplier={1.3}
          style={[
            filled ? styles.small : type.subheadline,
            { color: filled ? colors.onAccent : cell.look === 'plain' ? colors.textMuted : colors.text },
            cell.today && !filled && { fontFamily: font.bold },
          ]}>
          {day.getDate()}
        </Text>
        {filled && <Mark size={13} strokeWidth={3} color={colors.onAccent} />}
      </View>
    </Pressable>
  );
}

type Props = {
  month: Date;
  cells: CalendarCell[];
  selected: LocalDate;
  onSelect: (date: LocalDate) => void;
  /** -1 for the month before, 1 for the next. */
  onTurn: (step: -1 | 1) => void;
};

/** The month grid. Arrows or a sideways swipe change the month, frame 4.1. */
export function MonthCard({ month, cells, selected, onSelect, onTurn }: Props) {
  const { colors, type } = useTheme();
  const styles = useStyles(makeStyles);
  const swipe = useMemo(
    () =>
      PanResponder.create({
        // Taken from the day buttons only once the finger clearly moves sideways.
        onMoveShouldSetPanResponderCapture: (_, g) => Math.abs(g.dx) > 16 && Math.abs(g.dx) > Math.abs(g.dy) * 2,
        onPanResponderRelease: (_, g) => {
          if (Math.abs(g.dx) >= SWIPE) onTurn(g.dx < 0 ? 1 : -1);
        },
      }),
    [onTurn],
  );
  const arrow = (step: -1 | 1) => {
    const Icon = step < 0 ? ChevronLeft : ChevronRight;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={step < 0 ? 'Previous month' : 'Next month'}
        onPress={() => onTurn(step)}
        style={styles.arrow}>
        <Icon size={22} strokeWidth={1.75} color={colors.accent} />
      </Pressable>
    );
  };
  return (
    <View
      {...swipe.panHandlers}
      style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.line }]}>
      <View style={styles.head}>
        <Text accessibilityRole="header" style={[type.headline, styles.title, { color: colors.text }]}>
          {format(month, 'MMMM yyyy')}
        </Text>
        {arrow(-1)}
        {arrow(1)}
      </View>
      <View style={styles.grid}>
        {LETTERS.map((letter, index) => (
          <Text key={index} style={[type.caption, styles.letter, { color: colors.textMuted }]}>
            {letter}
          </Text>
        ))}
        {cells.map((cell) => (
          <Day key={cell.date} cell={cell} selected={cell.date === selected} onPress={() => onSelect(cell.date)} />
        ))}
      </View>
    </View>
  );
}

const makeStyles = ({ radius, space, touch, font }: Theme) => ({
  card: { marginHorizontal: space.s4, borderWidth: 1, borderRadius: radius.card, paddingHorizontal: space.s2, paddingBottom: space.s2 },
  head: { flexDirection: 'row', alignItems: 'center', paddingTop: 4, paddingLeft: space.s3 },
  title: { flex: 1 },
  arrow: { width: touch, height: touch, alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  letter: { width: '14.28%', textAlign: 'center' },
  cell: { width: '14.28%', height: touch, alignItems: 'center', justifyContent: 'center' },
  circle: { width: 36, height: 36, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
  small: { fontFamily: font.bold, fontSize: 12, lineHeight: 13 },
}) as const;
