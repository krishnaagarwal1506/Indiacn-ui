import { SITE_TITLE } from '@/constants';
import { renderSocialCard, SOCIAL_CARD_SIZE } from '@/utils/social-card';

export const alt = SITE_TITLE;
export const size = SOCIAL_CARD_SIZE;
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return renderSocialCard({
    title: SITE_TITLE,
    description: 'Build citizen-facing digital services with copy-paste ready React components.',
    label: 'UX4G-inspired • Accessible • Tailwind + Radix',
  });
}
