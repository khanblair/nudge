import type { ReactNode } from 'react';
import { Image, View, type ImageSourcePropType, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { radius } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

type BoxProps = { x: number; y: number; w: number; h: number; children?: ReactNode; style?: ViewStyle };

/** Places a layer with the design frame's own coordinates. */
export function Box({ x, y, w, h, children, style }: BoxProps) {
  return (
    <View style={[{ position: 'absolute', left: x, top: y, width: w, height: h }, style]}>
      {children}
    </View>
  );
}

export function Art({ source, size }: { source: ImageSourcePropType; size: number }) {
  return (
    <Image source={source} fadeDuration={0} style={{ position: 'absolute', width: size, height: size }} />
  );
}

export function Glass({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        {
          backgroundColor: colors.glass,
          borderWidth: 1,
          borderColor: colors.glassLine,
          borderRadius: radius.card,
          boxShadow: colors.lift,
        },
        style,
      ]}>
      {children}
    </View>
  );
}

export function Sparkle({ size, color }: { size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M12 0c1.3 6.6 5.4 10.7 12 12-6.6 1.3-10.7 5.4-12 12-1.3-6.6-5.4-10.7-12-12C6.6 10.7 10.7 6.6 12 0z"
        fill={color}
      />
    </Svg>
  );
}
