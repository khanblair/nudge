import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';

import { TabBar } from '@/components/ui/tab-bar';
import { isIntroSeen, isSetupDone } from '@/data/setup-repo';
import { PostedPrompt } from '@/features/ideas/posted-prompt';
import { useReminders } from '@/features/reminders/use-reminders';
import { useAutoBackup } from '@/features/settings/backup-actions';
import { useAppOpen } from '@/features/use-app-open';
import { useTheme } from '@/theme/use-theme';

/** Sends a new install to the intro, then holds the five tabs. */
export default function TabsLayout() {
  const { colors } = useTheme();
  useReminders();
  useAppOpen();
  useAutoBackup();
  if (!isSetupDone()) return <Redirect href={isIntroSeen() ? '/setup' : '/intro'} />;
  return (
    <>
      <Tabs
        tabBar={(props) => <TabBar {...props} />}
        screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.bg } }}>
        <Tabs.Screen name="index" />
        <Tabs.Screen name="calendar" />
        <Tabs.Screen name="stats" />
        <Tabs.Screen name="ideas" />
        <Tabs.Screen name="settings" />
      </Tabs>
      <PostedPrompt />
    </>
  );
}
