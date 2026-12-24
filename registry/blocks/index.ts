import { APPLICATION_BLOCKS } from '@/registry/blocks/application';
import { CONSENT_PAYMENT_BLOCKS } from '@/registry/blocks/consent-payment';
import { DASHBOARD_BLOCKS } from '@/registry/blocks/dashboard';
import { FEEDBACK_BLOCKS } from '@/registry/blocks/feedback';
import { IDENTITY_BLOCKS } from '@/registry/blocks/identity';
import { MINISTRY_BLOCKS } from '@/registry/blocks/ministry';
import { NOTIFICATIONS_BLOCKS } from '@/registry/blocks/notifications';
import { SEARCH_BLOCKS } from '@/registry/blocks/search';
import { STATUS_BLOCKS } from '@/registry/blocks/status';

import type { IBlock } from '@/registry/blocks/types';

/** Every block that has a preview, in docs order. */
export const BLOCKS: IBlock[] = [
  ...APPLICATION_BLOCKS,
  ...CONSENT_PAYMENT_BLOCKS,
  ...DASHBOARD_BLOCKS,
  ...FEEDBACK_BLOCKS,
  ...IDENTITY_BLOCKS,
  ...MINISTRY_BLOCKS,
  ...NOTIFICATIONS_BLOCKS,
  ...SEARCH_BLOCKS,
  ...STATUS_BLOCKS,
];

/** Looks up a block by its registry name. */
export const getBlock = (name: string) => BLOCKS.find(block => block.name === name);
