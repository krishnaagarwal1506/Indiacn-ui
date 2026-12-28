import { baseOptions } from '@/utils/layout.shared';
import { source } from '@/utils/source';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
// import { DocsLayout } from 'fumadocs-ui/layouts/notebook';
import { ReactNode } from 'react';


export default function Layout({ children }: { children: ReactNode }) {
  return (
    <DocsLayout {...baseOptions()} tree={source.pageTree}>
      {children}
    </DocsLayout>
  );
}
