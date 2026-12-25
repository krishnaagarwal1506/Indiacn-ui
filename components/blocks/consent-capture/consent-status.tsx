import { Tag } from '@/components/ui/tag';

import type { TConsentStatus } from '@/components/blocks/consent-capture/types';

const STATUS_TAGS = {
  active: { label: 'Active', color: 'success' },
  shared: { label: 'Shared', color: 'success' },
  'partly-shared': { label: 'Partly shared', color: 'warning' },
  'not-shared': { label: 'Not shared', color: 'neutral' },
  withdrawn: { label: 'Withdrawn', color: 'error' },
  expired: { label: 'Expired', color: 'neutral' },
} as const;

/** The state of a consent, in words as well as colour. */
function ConsentStatus({ status }: { status: TConsentStatus }) {
  const { label, color } = STATUS_TAGS[status];
  return <Tag color={color}>{label}</Tag>;
}

export { ConsentStatus };
