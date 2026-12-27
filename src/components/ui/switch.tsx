import { Pressable } from 'react-native';
import Animated from 'react-native-reanimated';

import { useStyles, useTheme, type Theme } from '@/theme/use-theme';

type Props = { value: boolean; onChange: (value: boolean) => void; label: string };

/** iOS round-knob switch. */
export function Switch({ value, onChange, label }: Props) {
  const { colors } = useTheme();
  const styles = useStyles(makeStyles);
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value }}
      onPress={() => onChange(!value)}
      style={styles.hit}>
      <Animated.View
        style={[
          styles.track,
          {
            backgroundColor: value ? colors.accent : colors.control,
            transitionProperty: 'backgroundColor',
            transitionDuration: 200,
          },
        ]}>
        <Animated.View
          style={[
            styles.knob,
            {
              transform: [{ translateX: value ? 20 : 0 }],
              transitionProperty: 'transform',
              transitionDuration: 200,
            },
          ]}
        />
      </Animated.View>
    </Pressable>
  );
}

const makeStyles = ({ touch }: Theme) => ({
  hit: { width: 51, height: touch, justifyContent: 'center' },
  track: { width: 51, height: 31, borderRadius: 16, padding: 2 },
  knob: {
    width: 27,
    height: 27,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    boxShadow: '0px 1px 3px rgba(0,0,0,0.25)',
  },
}) as const;
