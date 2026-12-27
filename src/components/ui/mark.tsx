import Svg, { Circle, Path } from 'react-native-svg';

/** The flat logo: an N with a dot. */
export function Mark({ size, color, dot }: { size: number; color: string; dot: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M6.6 18V7.4L14.8 18v-6.6"
        fill="none"
        stroke={color}
        strokeWidth={2.9}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx={16.9} cy={6.4} r={2.5} fill={dot} />
    </Svg>
  );
}
