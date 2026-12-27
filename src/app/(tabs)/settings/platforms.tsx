import { useState } from 'react';

import { useQuery } from '@/data/changes';
import { getPlatforms, savePlatforms } from '@/data/progress-repo';
import type { PlatformChoice } from '@/domain/setup';
import { PlatformEditor } from '@/features/settings/platform-editor';
import { Note } from '@/features/settings/rows';
import { attempt } from '@/features/settings/save';
import { SettingsScreen } from '@/features/settings/screen';

export default function Platforms() {
  const platforms = useQuery(getPlatforms);
  const [refused, setRefused] = useState(false);
  const change = (next: PlatformChoice[]) => {
    const none = !next.some((p) => p.enabled);
    setRefused(none);
    if (!none) attempt(() => savePlatforms(next));
  };
  return (
    <SettingsScreen title="Platforms">
      <PlatformEditor platforms={platforms} onChange={change} />
      {refused && <Note>Keep at least one platform on.</Note>}
      <Note>A target change applies to this week. Past weeks keep theirs.</Note>
    </SettingsScreen>
  );
}
