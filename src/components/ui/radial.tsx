import { useId } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, Ellipse, RadialGradient, Rect, Stop } from 'react-native-svg';

/** A soft round glow or floor shadow: full strength at the centre, clear at the edge. */
export function SoftSpot({ color, opacity, style }: { color: string; opacity: number; style: ViewStyle }) {
  const id = useId();
  const width = Number(style.width);
  const height = Number(style.height);
  return (
    <View style={style}>
      <Svg width={width} height={height}>
        <Defs>
          <RadialGradient id={id} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={color} stopOpacity={opacity} />
            <Stop offset="1" stopColor={color} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Ellipse cx={width / 2} cy={height / 2} rx={width / 2} ry={height / 2} fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

type BackdropProps = { tint: string; base: string; width: number; height: number; centerY: number };

/** Full-screen wash behind the intro art. */
export function TintBackdrop({ tint, base, width, height, centerY }: BackdropProps) {
  const id = useId();
  return (
    <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
      <Defs>
        <RadialGradient
          id={id}
          gradientUnits="userSpaceOnUse"
          cx={width / 2}
          cy={centerY}
          fx={width / 2}
          fy={centerY}
          rx={width}
          ry={340}>
          <Stop offset="0" stopColor={tint} />
          <Stop offset="1" stopColor={base} />
        </RadialGradient>
      </Defs>
      <Rect width={width} height={height} fill={`url(#${id})`} />
    </Svg>
  );
}

export function Ring({ size, color, width, dashed }: { size: number; color: string; width: number; dashed?: boolean }) {
  return (
    <Svg width={size} height={size}>
      <Circle
        cx={size / 2}
        cy={size / 2}
        r={(size - width) / 2}
        stroke={color}
        strokeWidth={width}
        strokeDasharray={dashed ? [5, 5] : undefined}
        fill="none"
      />
    </Svg>
  );
}
