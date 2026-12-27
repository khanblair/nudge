import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { CalendarDays, ChartColumn, House, Lightbulb, Settings, type LucideIcon } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TAB_BAR_HEIGHT } from '@/theme/tokens';
import { useStyles, useTheme } from '@/theme/use-theme';

const TABS: Record<string, { label: string; icon: LucideIcon }> = {
  index: { label: 'Home', icon: House },
  calendar: { label: 'Calendar', icon: CalendarDays },
  stats: { label: 'Stats', icon: ChartColumn },
  ideas: { label: 'Ideas', icon: Lightbulb },
  settings: { label: 'Settings', icon: Settings },
};

export function TabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const { colors, font, type } = useTheme();
  const styles = useStyles(makeStyles);
  const insets = useSafeAreaInsets();
  return (
    <View
      accessibilityRole="tablist"
      style={[
        styles.bar,
        { paddingBottom: insets.bottom, backgroundColor: colors.bar, borderColor: colors.line },
      ]}>
      {state.routes.map((route, index) => {
        const tab = TABS[route.name];
        if (!tab) return null;
        const selected = state.index === index;
        const color = selected ? colors.accent : colors.textMuted;
        const Icon = tab.icon;
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => {
              const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
              if (!selected && !event.defaultPrevented) navigateToTab(route.key);
            }}
            style={styles.tab}>
            <Icon size={24} strokeWidth={1.75} color={color} />
            <Text
              maxFontSizeMultiplier={1.3}
              style={[type.caption, { color }, selected && { fontFamily: font.semibold }]}>
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const makeStyles = () => ({
  bar: { position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', borderTopWidth: 1 },
  tab: { flex: 1, height: TAB_BAR_HEIGHT, paddingTop: 10, alignItems: 'center' },
}) as const;
