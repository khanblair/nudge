import { cubicBezier, useReducedMotion, type CSSAnimationProperties } from 'react-native-reanimated';

// Keyframes ported from design frames I.0 to I.4. Ambient motion loops. Entrances
// play once and hold, so each duration is the slice of the board loop they used.

type Frames = CSSAnimationProperties['animationName'];
type Easing = CSSAnimationProperties['animationTimingFunction'];

const soft = cubicBezier(0.2, 0.9, 0.3, 1);
const springy = cubicBezier(0.3, 1.3, 0.5, 1);
const turn = (deg: number) => ({ transform: [{ rotate: `${deg}deg` }] });
const lift = (y: number) => ({ transform: [{ translateY: y }] });
const squeeze = (x: number, y: number) => ({ transform: [{ scaleX: x }, { scaleY: y }] });
const fade = (opacity: number, scale: number) => ({ opacity, transform: [{ scale }] });
const flick = (x: number, y: number, skew: number) => ({
  transform: [{ scaleX: x }, { scaleY: y }, { skewX: `${skew}deg` }],
});

function loop(animationName: Frames, ms: number, easing: Easing = 'ease-in-out', delay = 0) {
  return {
    animationName,
    animationDuration: ms,
    animationTimingFunction: easing,
    animationDelay: delay,
    animationIterationCount: 'infinite',
  } as CSSAnimationProperties;
}

function once(animationName: Frames, ms: number, easing: Easing = soft, delay = 0) {
  return {
    animationName,
    animationDuration: ms,
    animationTimingFunction: easing,
    animationDelay: delay,
    animationFillMode: 'both',
  } as CSSAnimationProperties;
}

export const motion = {
  swing: loop(
    { '0%': turn(0), '6%': turn(15), '13%': turn(-12), '20%': turn(8), '27%': turn(-5),
      '34%': turn(3), '41%': turn(-1), '48%': turn(0), '100%': turn(0) },
    4800,
  ),
  clap: loop(
    { '0%': turn(0), '9%': turn(22), '16%': turn(-20), '23%': turn(14), '30%': turn(-9),
      '37%': turn(5), '44%': turn(-2), '52%': turn(0), '100%': turn(0) },
    4800,
  ),
  waves: loop(
    { '0%': fade(0, 0.9), '12%': fade(0.9, 0.97), '36%': fade(0, 1.12), '100%': fade(0, 0.9) },
    4800,
    'ease-out',
  ),
  shade: (ms: number) =>
    loop({ '0%': fade(1, 1), '50%': fade(0.65, 0.84), '100%': fade(1, 1) }, ms),
  glow: (ms: number) =>
    loop({ '0%': fade(0.95, 1), '50%': fade(0.55, 1.14), '100%': fade(0.95, 1) }, ms),
  float: (ms = 4800, delay = 0) =>
    loop({ '0%': lift(0), '50%': lift(-11), '100%': lift(0) }, ms, 'ease-in-out', delay),
  flicker: loop(
    { '0%': flick(1, 1, 0), '20%': flick(0.97, 1.05, 2), '42%': flick(1.03, 0.97, -1.5),
      '63%': flick(0.98, 1.04, 1), '81%': flick(1.02, 0.98, -2), '100%': flick(1, 1, 0) },
    2200,
  ),
  twinkle: (delay: number) =>
    loop(
      {
        '0%': { opacity: 0.25, transform: [{ scale: 0.45 }, { rotate: '0deg' }] },
        '50%': { opacity: 1, transform: [{ scale: 1 }, { rotate: '45deg' }] },
        '100%': { opacity: 0.25, transform: [{ scale: 0.45 }, { rotate: '0deg' }] },
      },
      2400,
      'ease-in-out',
      delay,
    ),
  ripple: (delay: number) =>
    ({
      ...loop({ '0%': fade(0.7, 0.72), '80%': fade(0, 1.75), '100%': fade(0, 1.75) }, 3600, 'ease-out', delay),
    }) as CSSAnimationProperties,
  pop: once({ '0%': fade(1, 0), '62%': fade(1, 1.22), '100%': fade(1, 1) }, 770),
  drop: once(
    {
      '0%': { opacity: 0, transform: [{ translateY: 26 }, { scale: 0.94 }] },
      '100%': { opacity: 1, transform: [{ translateY: 0 }, { scale: 1 }] },
    },
    670,
  ),
  flyin: (dx: number, dy: number, delay: number) =>
    once(
      {
        '0%': { opacity: 0, transform: [{ translateX: dx }, { translateY: dy }, { scale: 0.85 }] },
        '100%': { opacity: 1, transform: [{ translateX: 0 }, { translateY: 0 }, { scale: 1 }] },
      },
      1060,
      soft,
      delay,
    ),
  coin: (delay: number) =>
    once(
      {
        '0%': { transform: [{ scale: 0 }, { rotate: '-50deg' }] },
        '64%': { transform: [{ scale: 1.18 }, { rotate: '6deg' }] },
        '100%': { transform: [{ scale: 1 }, { rotate: '0deg' }] },
      },
      670,
      springy,
      delay,
    ),
  shackle: once(
    { '0%': lift(-30), '41%': lift(-30), '79%': lift(4), '100%': lift(0) },
    1630,
    cubicBezier(0.4, 0, 0.3, 1),
  ),
  squash: once(
    { '0%': squeeze(1, 1), '57%': squeeze(1, 1), '71%': squeeze(1.05, 0.95),
      '86%': squeeze(0.98, 1.02), '100%': squeeze(1, 1) },
    2020,
    'ease-out',
  ),
  tilein: once(
    {
      '0%': { opacity: 0, transform: [{ scale: 0.55 }, { rotate: '-14deg' }] },
      '69%': { opacity: 1, transform: [{ scale: 1.07 }, { rotate: '3deg' }] },
      '100%': { opacity: 1, transform: [{ scale: 1 }, { rotate: '0deg' }] },
    },
    1040,
  ),
  rise: (delay = 0) =>
    once(
      {
        '0%': { opacity: 0, transform: [{ translateY: 16 }] },
        '29%': { opacity: 0, transform: [{ translateY: 16 }] },
        '100%': { opacity: 1, transform: [{ translateY: 0 }] },
      },
      1120,
      'ease-out',
      delay,
    ),
};

/** With reduced motion on, nothing moves and every element rests in its final place. */
export function useMotion() {
  const reduced = useReducedMotion();
  return (style: CSSAnimationProperties) => (reduced ? undefined : style);
}
