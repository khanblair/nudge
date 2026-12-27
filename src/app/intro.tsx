import { router } from 'expo-router';
import { useCallback, useState } from 'react';

import { markIntroSeen } from '@/data/setup-repo';
import { SlidePager } from '@/features/intro/slide-pager';
import { Splash } from '@/features/intro/splash';

export default function Intro() {
  const [splash, setSplash] = useState(true);
  const showSlides = useCallback(() => setSplash(false), []);
  const finish = () => {
    markIntroSeen();
    router.replace('/setup');
  };
  return splash ? <Splash onDone={showSlides} /> : <SlidePager onDone={finish} />;
}
