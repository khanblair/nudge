import { CircleAlert, CircleCheck, Download, Upload, type LucideIcon } from 'lucide-react-native';
import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Notice } from '@/components/ui/notice';
import { Switch } from '@/components/ui/switch';
import { Toast } from '@/components/ui/toast';
import { phoneCounts, type BackupState } from '@/data/backup-repo';
import { backupWhen, folderLabel, PROBLEM_TEXT, replaceWarning, type Backup } from '@/domain/backup';
import {
  chooseFolder,
  exportNow,
  importBackup,
  pickBackup,
  setAutomatic,
  useBackupState,
} from '@/features/settings/backup-actions';
import { Note, Row } from '@/features/settings/rows';
import { SettingsScreen } from '@/features/settings/screen';
import { TAB_BAR_HEIGHT } from '@/theme/tokens';
import { useStyles, type Theme } from '@/theme/use-theme';

type Problem = { text: string; action: string; run: () => void };

function useBackupScreen() {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [asking, setAsking] = useState<Backup | null>(null);
  const [done, setDone] = useState<string | null>(null);

  /** Runs one action and shows what went wrong, with the way to try again. */
  const attempt = async (failure: string, action: string, job: () => Promise<void>, fix?: () => void) => {
    setProblem(null);
    try {
      await job();
    } catch (error) {
      console.warn(failure, error);
      // The button does what its label says; without a fix it is the same job again.
      setProblem({ text: failure, action, run: fix ?? (() => attempt(failure, action, job)) });
    }
  };

  const folder = () =>
    attempt('Could not use that folder.', 'Choose folder', async () => {
      await chooseFolder();
    });
  const pick = () =>
    attempt('Could not read that file. Your data is unchanged.', 'Pick another file', async () => {
      const parsed = await pickBackup();
      if (!parsed) return;
      if (parsed.ok) return setAsking(parsed.backup);
      setProblem({
        text: `Import failed. ${PROBLEM_TEXT[parsed.problem]} Your data is unchanged.`,
        action: 'Pick another file',
        run: pick,
      });
    });

  const replace = (backup: Backup) => {
    setAsking(null);
    const job = async () => {
      if ((await importBackup(backup)) === 'done') return setDone('Backup imported');
      setProblem({
        text: 'Could not save a copy of your data first, so nothing was changed. Choose the folder again.',
        action: 'Choose folder',
        run: folder,
      });
    };
    return attempt('Import failed. Your data is unchanged.', 'Pick another file', job, pick);
  };
  const automatic = (on: boolean) =>
    attempt('Could not turn that on.', 'Choose folder', () => setAutomatic(on), folder);
  const save = () => {
    const job = async () => {
      if (await exportNow()) setDone('Backup saved');
    };
    return attempt('Could not write to the folder. Choose it again.', 'Choose folder', job, folder);
  };

  return { problem, asking, setAsking, done, setDone, pick, replace, folder, automatic, save };
}

/** A failed automatic write is shown until one succeeds. */
function shownProblem(problem: Problem | null, state: BackupState, folder: () => void): Problem | null {
  if (problem) return problem;
  if (!state.failed) return null;
  return { text: 'The last backup was not written. Choose the folder again.', action: 'Choose folder', run: folder };
}

/** Automatic backup, export and import, frames 11.1 to 11.5. */
export default function BackupScreen() {
  const styles = useStyles(makeStyles);
  const insets = useSafeAreaInsets();
  const state = useBackupState();
  const screen = useBackupScreen();
  const { setDone } = screen;
  const clear = useCallback(() => setDone(null), [setDone]);
  const problem = shownProblem(screen.problem, state, screen.folder);
  const button = (Icon: LucideIcon) =>
    function ButtonIcon(color: string) {
      return <Icon size={18} strokeWidth={1.75} color={color} />;
    };
  return (
    <View style={styles.fill}>
      <SettingsScreen title="Backup">
        {problem && (
          <Notice icon={CircleAlert} tone="danger" text={problem.text} action={problem.action} onAction={problem.run} />
        )}
        <Card>
          <Row
            title="Automatic backup"
            trailing={<Switch value={state.auto} onChange={screen.automatic} label="Automatic backup" />}
          />
          <Row
            title="Folder"
            value={state.folder ? folderLabel(state.folder) : 'Not chosen'}
            onPress={screen.folder}
          />
          {state.last && <Row title="Last backup" value={backupWhen(state.last, new Date())} />}
        </Card>
        <Note>A backup never includes your AI key.</Note>
        <View style={styles.actions}>
          <Button label="Export now" icon={button(Upload)} onPress={screen.save} />
          <Button variant="soft" label="Import a backup" icon={button(Download)} onPress={screen.pick} />
        </View>
      </SettingsScreen>
      {screen.done && (
        <Toast message={screen.done} icon={CircleCheck} bottom={TAB_BAR_HEIGHT + insets.bottom + 12} onDone={clear} />
      )}
      {screen.asking && (
        <ConfirmDialog
          title="Replace all data?"
          body={replaceWarning(phoneCounts(), backupWhen(screen.asking.createdAt, new Date()), !!state.folder)}
          cancel="Cancel"
          confirm="Replace"
          danger
          onCancel={() => screen.setAsking(null)}
          onConfirm={() => screen.replace(screen.asking!)}
        />
      )}
    </View>
  );
}

const makeStyles = ({ v, space }: Theme) => ({
  fill: { flex: 1 },
  actions: { paddingHorizontal: space.s4, paddingTop: v(12), gap: v(10) },
}) as const;
