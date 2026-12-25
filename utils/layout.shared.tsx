import { GITHUB_URL } from '@/constants';

import type { DocsLayoutProps } from 'fumadocs-ui/layouts/notebook';

/** Shared fumadocs layout options: and a header with a tab for each section. */
export function baseOptions(): Omit<DocsLayoutProps, 'tree' | 'children'> {
  return {
    nav: {
      title: 'IndiaCN UI',
      mode: 'top',
    },
    githubUrl: GITHUB_URL,
    tabMode: 'navbar',
    sidebar: {
      tabs: [
        { title: 'Docs', description: 'Components and guides', url: '/docs' },
        { title: 'Blocks', description: 'Dashboards, websites and flows', url: '/blocks' },
      ],
    },
  };
}
