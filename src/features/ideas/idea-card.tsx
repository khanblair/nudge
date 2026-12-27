import { Bookmark, RefreshCw, type LucideIcon } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { PlatformIcon } from '@/components/ui/platform-icon';
import type { Idea } from '@/domain/ideas';
import { platformName } from '@/domain/setup';
import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

const EFFORT = { quick: 'Quick, 2 min', long: 'Long, 30 min' };

type IconButtonProps = { label: string; icon: LucideIcon; filled?: boolean; onPress: () => void };

function IconButton({ label, icon: Icon, filled, onPress }: IconButtonProps) {
  const { colors } = useTheme();
  const styles = useStyles(makeStyles);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: !!filled }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.icon,
        { backgroundColor: pressed ? colors.accentSoft : colors.surface, borderColor: colors.line },
      ]}>
      <Icon size={22} strokeWidth={1.75} color={colors.text} fill={filled ? colors.text : 'none'} />
    </Pressable>
  );
}

type Props = {
  idea: Idea;
  saved: boolean;
  onUse: () => void;
  onSave: () => void;
  onAnother: () => void;
};

/** One idea with Use, Save and Another. */
export function IdeaCard({ idea, saved, onUse, onSave, onAnother }: Props) {
  const { colors, font, type } = useTheme();
  const styles = useStyles(makeStyles);
  const muted = [type.footnote, { color: colors.textMuted }];
  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.line }]}>
      <View style={styles.head}>
        <View style={styles.source}>
          <PlatformIcon id={idea.platform} size={16} color={colors.textMuted} />
          <Text style={[muted, styles.sourceText]}>
            <Text style={{ fontFamily: font.semibold, color: colors.text }}>{platformName(idea.platform)}</Text>
            {`, ${idea.format}`}
          </Text>
        </View>
        <Text style={[muted, styles.pill, { backgroundColor: colors.tile }]}>{EFFORT[idea.effort]}</Text>
      </View>
      <Text accessibilityRole="header" style={[type.headline, styles.hook, { color: colors.text }]}>
        {idea.hook}
      </Text>
      <Text style={[type.subheadline, styles.gap, { color: colors.text }]}>{idea.caption}</Text>
      {!!idea.hashtags && <Text style={[type.footnote, styles.gap, { color: colors.accent }]}>{idea.hashtags}</Text>}
      <View style={styles.actions}>
        <View style={styles.use}>
          <Button variant="soft" label="Use idea" onPress={onUse} />
        </View>
        <IconButton label={saved ? 'Remove saved idea' : 'Save idea'} icon={Bookmark} filled={saved} onPress={onSave} />
        <IconButton label="Show another idea" icon={RefreshCw} onPress={onAnother} />
      </View>
    </View>
  );
}

const makeStyles = ({ radius, space, touch }: Theme) => ({
  card: {
    marginTop: space.s3,
    marginHorizontal: space.s4,
    borderWidth: 1,
    borderRadius: radius.card,
    paddingVertical: 14,
    paddingHorizontal: space.s4,
  },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.s2 },
  source: { flexShrink: 1, flexDirection: 'row', alignItems: 'center', gap: 6 },
  sourceText: { flexShrink: 1 },
  pill: { borderRadius: radius.tile, paddingHorizontal: 10, paddingVertical: 2, overflow: 'hidden' },
  hook: { marginTop: space.s2 },
  gap: { marginTop: 6 },
  actions: { flexDirection: 'row', gap: space.s2, marginTop: 10 },
  use: { flex: 1 },
  icon: { width: touch, height: touch, borderWidth: 1, borderRadius: radius.button, alignItems: 'center', justifyContent: 'center' },
}) as const;
