import { Linking } from 'react-native';

import type { PlatformId } from '@/domain/setup';

// Web addresses only: Android hands them to the app when it is installed. Tested per app at T4.3.
const LINKS: Record<PlatformId, string> = {
  linkedin: 'https://www.linkedin.com/feed/',
  youtube: 'https://www.youtube.com/',
  x: 'https://x.com/compose/post',
  instagram: 'https://www.instagram.com/',
  tiktok: 'https://www.tiktok.com/upload',
  facebook: 'https://www.facebook.com/',
};

export const openPlatform = (id: PlatformId) => Linking.openURL(LINKS[id]);
