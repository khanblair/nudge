import type { IconDefinition } from '@fortawesome/free-brands-svg-icons';
import { faFacebook } from '@fortawesome/free-brands-svg-icons/faFacebook';
import { faInstagram } from '@fortawesome/free-brands-svg-icons/faInstagram';
import { faLinkedinIn } from '@fortawesome/free-brands-svg-icons/faLinkedinIn';
import { faTiktok } from '@fortawesome/free-brands-svg-icons/faTiktok';
import { faXTwitter } from '@fortawesome/free-brands-svg-icons/faXTwitter';
import { faYoutube } from '@fortawesome/free-brands-svg-icons/faYoutube';
import Svg, { Path } from 'react-native-svg';

import type { PlatformId } from '@/domain/setup';
import { useTheme } from '@/theme/use-theme';

const LOGOS: Record<PlatformId, IconDefinition> = {
  linkedin: faLinkedinIn,
  youtube: faYoutube,
  x: faXTwitter,
  instagram: faInstagram,
  tiktok: faTiktok,
  facebook: faFacebook,
};

// Logo shapes: Font Awesome Free, CC BY 4.0, https://fontawesome.com/license/free

/** The platform's own logo in one colour, so it follows the theme. */
export function PlatformIcon({ id, size = 18, color }: { id: PlatformId; size?: number; color: string }) {
  const { sz } = useTheme();
  const [width, height, , , path] = LOGOS[id].icon;
  return (
    <Svg width={sz(size)} height={sz(size)} viewBox={`0 0 ${width} ${height}`}>
      <Path d={String(path)} fill={color} />
    </Svg>
  );
}
