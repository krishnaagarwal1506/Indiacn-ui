'use client';

import { usePathname } from 'next/navigation';

import { AccessibilityWidget } from '@/components/ui/accessibility-widget';

/** The site's accessibility panel. Left out of block previews, where it would cover the block. */
export function SiteAccessibilityWidget() {
  const pathname = usePathname();

  return pathname.startsWith('/blocks/') ? null : <AccessibilityWidget />;
}
