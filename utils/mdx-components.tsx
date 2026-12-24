import defaultMdxComponents from 'fumadocs-ui/mdx';

import { BlockPreview } from '@/components/docs/block-preview';
import { ComponentPreview } from '@/components/docs/component-preview';
import { ComponentPreviewTabs } from '@/components/docs/component-preview-tabs';
import { ComponentSource } from '@/components/docs/component-source';

import type { MDXComponents } from 'mdx/types';

/** Returns the MDX component map, merging in any per-page overrides. */
export function getMDXComponents(components?: MDXComponents): MDXComponents {
  return {
    ...defaultMdxComponents,
    BlockPreview,
    ComponentPreview,
    ComponentPreviewTabs,
    ComponentSource,
    ...components,
  };
}
