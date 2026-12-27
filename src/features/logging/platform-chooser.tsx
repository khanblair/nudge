import { ActionSheet } from '@/components/ui/action-sheet';
import { PlatformIcon } from '@/components/ui/platform-icon';
import type { PlatformId } from '@/domain/setup';

export type ChooserPlatform = { id: PlatformId; name: string; logged: number; target: number };

type Props = {
  title: string;
  platforms: ChooserPlatform[];
  onPick: (id: PlatformId) => void;
  onCancel: () => void;
};

/** Frame 3.4. Platforms keep the order the user set, not the order of need. */
export function PlatformChooser({ title, platforms, onPick, onCancel }: Props) {
  return (
    <ActionSheet
      title={title}
      onCancel={onCancel}
      onPick={(key) => onPick(key as PlatformId)}
      actions={platforms.map((p) => ({
        key: p.id,
        label: `${p.name}, ${p.logged} of ${p.target}`,
        icon: (color) => <PlatformIcon id={p.id} color={color} />,
      }))}
    />
  );
}
