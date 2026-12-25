import { BlockPreviewFrame } from '@/components/docs/block-preview-frame';
import { getBlock } from '@/registry/blocks';

/**
 * Full-page previews of a block, with the files it installs. `screens` limits it to some of
 * the previews.
 */
export function BlockPreview({ name, screens }: { name: string; screens?: string[] }) {
  const block = getBlock(name);
  // A typo should fail the build, not publish an empty page.
  if (!block) throw new Error(`BlockPreview: no block named "${name}"`);
  const shown = screens
    ? screens.map(id => {
        const screen = block.screens.find(candidate => candidate.id === id);
        if (!screen) throw new Error(`BlockPreview: "${name}" has no screen "${id}"`);
        return screen;
      })
    : block.screens;

  return (
    <BlockPreviewFrame
      name={name}
      title={block.title}
      screens={shown.map(({ id, title, height }) => ({ id, title, height }))}
    />
  );
}
