import { useEffect, useState } from 'react';
import { BackHandler } from 'react-native';

import { Button } from '@/components/ui/button';
import { addNiche, blockedReason, defaultDraft, type SetupDraft } from '@/domain/setup';
import { NichesStep } from '@/features/setup/niches-step';
import { PermissionDenied } from '@/features/setup/permission-denied';
import { PlatformsStep, TargetsStep } from '@/features/setup/platform-steps';
import { SetupShell, STEP_COUNT } from '@/features/setup/setup-shell';
import { TimesStep } from '@/features/setup/times-step';
import { useFinishSetup } from '@/features/setup/use-finish-setup';

const PAGES = [
  { title: 'Platforms', description: 'Choose where you post. You can change this later.' },
  { title: 'Niches', description: 'Topics you post about. Add at least one.' },
  { title: 'Targets', description: 'Posts you want each week.' },
  { title: 'Reminder times', description: 'All three can be switched off later.' },
];

export default function Setup() {
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<SetupDraft>(defaultDraft);
  const [topic, setTopic] = useState('');
  const { state, finish, skip } = useFinishSetup();
  const update = (part: Partial<SetupDraft>) => setDraft((d) => ({ ...d, ...part }));

  useEffect(() => {
    // Android back returns to the previous step.
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (state === 'denied') skip();
      else if (step === 0) return false;
      else setStep(step - 1);
      return true;
    });
    return () => sub.remove();
  }, [step, state, skip]);

  if (state === 'denied') return <PermissionDenied onContinue={skip} />;

  const last = step === STEP_COUNT - 1;
  // A topic typed but not added yet counts, and Next adds it.
  const niches = step === 1 ? addNiche(draft.niches, topic) : draft.niches;
  const reason = blockedReason(step, { ...draft, niches });
  const platforms = { platforms: draft.platforms, onChange: (p: SetupDraft['platforms']) => update({ platforms: p }) };
  return (
    <SetupShell
      step={step}
      {...PAGES[step]}
      hint={last && state === 'failed' ? 'Not saved. Free some space, then try again.' : reason}
      footer={
        <Button
          label={last ? 'Finish setup' : 'Next'}
          disabled={!!reason}
          onPress={() => {
            if (state === 'busy') return;
            if (last) return finish(draft);
            if (step === 1) {
              update({ niches });
              setTopic('');
            }
            setStep(step + 1);
          }}
        />
      }>
      {step === 0 && <PlatformsStep {...platforms} />}
      {step === 1 && (
        <NichesStep
          niches={draft.niches}
          onChange={(niches) => update({ niches })}
          text={topic}
          onText={setTopic}
        />
      )}
      {step === 2 && <TargetsStep {...platforms} />}
      {step === 3 && <TimesStep times={draft.times} onChange={(times) => update({ times })} />}
    </SetupShell>
  );
}
