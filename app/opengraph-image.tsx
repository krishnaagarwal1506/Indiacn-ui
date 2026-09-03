import { ImageResponse } from 'next/og';

import { SITE_TITLE } from '@/constants';
import { OG_CONTENT_TYPE, OG_SIZE, OgCard } from '@/utils/seo/og-card';

export const alt = SITE_TITLE;
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

/* eslint-disable eslint-frontend-rules/no-default-export -- Next.js Open Graph image routes require a default export. */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <OgCard
        eyebrow='UX4G-inspired • Accessible • Tailwind + Radix'
        title={SITE_TITLE}
        titleFontSize={60}
        description='Build citizen-facing digital services with copy-paste ready React components.'
      />
    ),
    size,
  );
}
