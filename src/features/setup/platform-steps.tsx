import { StyleSheet, Text } from 'react-native';

import { Card } from '@/components/ui/card';
import { NumberStepper } from '@/components/ui/number-stepper';
import { Switch } from '@/components/ui/switch';
import {
  clampTarget,
  MAX_TARGET,
  MIN_TARGET,
  platformName,
  weeklyTotal,
  type PlatformChoice,
} from '@/domain/setup';
import { type } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { PLATFORM_INSET, SetupPlatformRow } from './platform-row';

type Props = { platforms: PlatformChoice[]; onChange: (platforms: PlatformChoice[]) => void };

function patch({ platforms, onChange }: Props, id: PlatformChoice['id'], part: Partial<PlatformChoice>) {
  onChange(platforms.map((p) => (p.id === id ? { ...p, ...part } : p)));
}

/** Step 1: frames 1.1 and 1.2. */
export function PlatformsStep(props: Props) {
  return (
    <Card inset={PLATFORM_INSET}>
      {props.platforms.map((p) => (
        <SetupPlatformRow key={p.id} id={p.id} name={platformName(p.id)}>
          <Switch
            label={platformName(p.id)}
            value={p.enabled}
            onChange={(enabled) => patch(props, p.id, { enabled })}
          />
        </SetupPlatformRow>
      ))}
    </Card>
  );
}

/** Step 3: frame 1.5. */
export function TargetsStep(props: Props) {
  const { colors } = useTheme();
  const total = weeklyTotal(props.platforms);
  return (
    <>
      <Card inset={PLATFORM_INSET}>
        {props.platforms
          .filter((p) => p.enabled)
          .map((p) => (
            <SetupPlatformRow key={p.id} id={p.id} name={platformName(p.id)}>
              <NumberStepper
                label={platformName(p.id)}
                value={p.target}
                min={MIN_TARGET}
                max={MAX_TARGET}
                onChange={(target) => patch(props, p.id, { target: clampTarget(target) })}
              />
            </SetupPlatformRow>
          ))}
      </Card>
      <Text style={[type.footnote, styles.total, { color: colors.textMuted }]}>
        {`${total} ${total === 1 ? 'post' : 'posts'} a week`}
      </Text>
    </>
  );
}

const styles = StyleSheet.create({
  total: { paddingTop: 6, paddingHorizontal: 32 },
});
