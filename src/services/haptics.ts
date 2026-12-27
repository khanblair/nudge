import * as Haptics from 'expo-haptics';

/** A light tap for a saved post. A phone without a vibrator ignores it. */
export function tick() {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
}
