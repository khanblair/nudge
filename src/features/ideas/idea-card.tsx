import { Layers, type LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { PlatformIcon } from '@/components/ui/platform-icon';
import type { Effort } from '@/domain/ideas';
import { platformName, type PlatformId } from '@/domain/setup';
import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

const EFFORT = { quick: 'Quick, 2 min', long: 'Long, 30 min' };

type IconButtonProps = { label: string; icon: LucideIcon; on?: boolean; danger?: boolean; onPress: () => void };

export function IconButton({ label, icon: Icon, on, danger, onPress }: IconButtonProps) {
  const { colors } = useTheme();
  const styles = useStyles(makeStyles);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: !!on }}
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => [
        styles.icon,
        {
          backgroundColor: on || pressed ? colors.accentSoft : colors.surface,
          borderColor: on || danger ? 'transparent' : colors.line,
        },
      ]}>
      <Icon size={22} strokeWidth={1.75} color={danger ? colors.danger : on ? colors.accent : colors.text} />
    </Pressable>
  );
}

export type CardIdea = {
  platformId: PlatformId | null;
  format: string;
  effort: Effort;
  hook: string;
  caption: string;
  hashtags: string;
};

type Props = {
  idea: CardIdea;
  /** A line under the platform, such as where a pack idea comes from. */
  note?: string;
  onUse: () => void;
  /** Opens the idea for editing. */
  onOpen?: () => void;
  /** The icon buttons beside Use. */
  children: ReactNode;
};

/** One idea, for every source: AI, saved and pack. */
export function IdeaCard({ idea, note, onUse, onOpen, children }: Props) {
  const { colors, font, type } = useTheme();
  const styles = useStyles(makeStyles);
  const muted = [type.footnote, { color: colors.textMuted }];
  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.line }]}>
      <View style={styles.head}>
        <View style={styles.source}>
          {idea.platformId ? (
            <PlatformIcon id={idea.platformId} size={16} color={colors.textMuted} />
          ) : (
            <Layers size={16} strokeWidth={1.75} color={colors.textMuted} />
          )}
          <Text style={[muted, styles.shrink]}>
            <Text style={[font.semibold, { color: colors.text }]}>
              {idea.platformId ? platformName(idea.platformId) : 'Any platform'}
            </Text>
            {`, ${idea.format}`}
          </Text>
        </View>
        <Text style={[muted, styles.pill, { backgroundColor: colors.tile }]}>{EFFORT[idea.effort]}</Text>
      </View>
      {!!note && <Text style={[muted, styles.gap]}>{note}</Text>}
      <Pressable
        accessibilityRole={onOpen ? 'button' : undefined}
        accessibilityHint={onOpen ? 'Opens the idea to edit it' : undefined}
        disabled={!onOpen}
        onPress={onOpen}>
        <Text style={[type.headline, styles.hook, { color: colors.text }]}>{idea.hook}</Text>
        {!!idea.caption && <Text style={[type.subheadline, styles.gap, { color: colors.text }]}>{idea.caption}</Text>}
        {!!idea.hashtags && (
          <Text style={[type.footnote, styles.gap, { color: colors.accent }]}>{idea.hashtags}</Text>
        )}
      </Pressable>
      <View style={styles.actions}>
        <View style={styles.use}>
          <Button variant="soft" label="Use idea" onPress={onUse} />
        </View>
        {children}
      </View>
    </View>
  );
}

const makeStyles = ({ v, sz, radius, space, buttonHeight }: Theme) => ({
  card: {
    marginTop: v(12),
    marginHorizontal: space.s4,
    borderWidth: 1,
    borderRadius: radius.card,
    paddingVertical: v(14),
    paddingHorizontal: space.s4,
  },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.s2 },
  source: { flexShrink: 1, flexDirection: 'row', alignItems: 'center', gap: 6 },
  shrink: { flexShrink: 1 },
  pill: { borderRadius: radius.tile, paddingHorizontal: 10, paddingVertical: v(2), overflow: 'hidden' },
  hook: { marginTop: v(8) },
  gap: { marginTop: v(6) },
  actions: { flexDirection: 'row', gap: space.s2, marginTop: v(10) },
  use: { flex: 1 },
  icon: {
    width: Math.max(sz(48), buttonHeight),
    height: buttonHeight,
    borderWidth: 1,
    borderRadius: radius.button,
    alignItems: 'center',
    justifyContent: 'center',
  },
}) as const;
