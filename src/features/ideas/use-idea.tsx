import * as Clipboard from 'expo-clipboard';
import { Check, CircleAlert } from 'lucide-react-native';
import { useState } from 'react';

import { ensurePackRow, setPending, type IdeaSource } from '@/data/ideas-repo';
import { getNiches } from '@/data/progress-repo';
import { blanksIn, fillBlanks } from '@/domain/blanks';
import { ideaText, type Idea } from '@/domain/ideas';
import { platformName, type PlatformId } from '@/domain/setup';
import { chooserPlatforms } from '@/features/logging/chooser-platforms';
import { PlatformChooser } from '@/features/logging/platform-chooser';
import type { ToastState } from '@/features/logging/use-logging';
import { openPlatform } from '@/services/platforms';

import { FillSheet } from './fill-sheet';

/** An idea to use. `row` gives the id of its stored row, adding the row if it has none yet. */
export type Usable = {
  row: () => number;
  source?: IdeaSource;
  platformId: PlatformId | null;
  hook: string;
  caption: string;
  hashtags: string;
};

export const usablePack = (idea: Idea): Usable => ({
  ...idea,
  row: () => ensurePackRow(idea),
  platformId: idea.platform,
});

/** Only your own words and the pack hold blanks. In AI or shared text, braces are just text. */
const blanksOf = (idea: Usable): string[] =>
  idea.source === 'ai' || idea.source === 'shared' ? [] : blanksIn(idea.hook, idea.caption);

/** The niche fills the topic by itself; everything else is asked. */
function withTopic(idea: Usable): Usable {
  const topic = getNiches()[0];
  if (!topic || !blanksOf(idea).includes('topic')) return idea;
  const put = (text: string) => fillBlanks(text, { topic });
  return { ...idea, hook: put(idea.hook), caption: put(idea.caption) };
}

async function send(idea: Usable, platformId: PlatformId, setToast: (toast: ToastState) => void) {
  try {
    await Clipboard.setStringAsync(ideaText(idea));
    setPending(idea.row(), platformId);
    setToast({ message: 'Copied', icon: Check });
    await openPlatform(platformId);
  } catch (error) {
    console.warn('Idea not opened', error);
    setToast({ message: `Open ${platformName(platformId)} to post.`, icon: CircleAlert });
  }
}

/**
 * Use an idea: ask for a platform and for blanks if it needs them, copy it and open the app.
 * The caller draws `sheets`. The "Posted?" question is asked elsewhere, in one place only.
 */
export function useIdea(setToast: (toast: ToastState) => void) {
  const [asking, setAsking] = useState<Usable | null>(null);

  const next = (idea: Usable) => {
    if (idea.platformId && blanksOf(idea).length === 0) {
      setAsking(null);
      send(idea, idea.platformId, setToast);
    } else {
      setAsking(idea);
    }
  };

  const blanks = asking ? blanksOf(asking) : [];
  const sheets = !asking ? null : !asking.platformId ? (
    <PlatformChooser
      title="Post it on"
      platforms={chooserPlatforms()}
      onCancel={() => setAsking(null)}
      onPick={(platformId) => next({ ...asking, platformId })}
    />
  ) : (
    <FillSheet
      blanks={blanks}
      text={[asking.hook, asking.caption].filter(Boolean).join('\n')}
      onCancel={() => setAsking(null)}
      onDone={(values) =>
        next({ ...asking, hook: fillBlanks(asking.hook, values), caption: fillBlanks(asking.caption, values) })
      }
    />
  );

  return { use: (idea: Usable) => next(withTopic(idea)), sheets };
}
