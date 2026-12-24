import {
  ConsentCaptureColumn,
  ConsentCaptureDataSharing,
  ConsentCaptureDefault,
  ConsentCaptureFull,
  ConsentCaptureHistory,
  ConsentCaptureLog,
  ConsentCaptureManage,
  ConsentCaptureNotGiven,
  ConsentCaptureWithdraw,
} from '@/components/examples/blocks/consent-capture-demo';
import {
  DeclarationAfterScroll,
  DeclarationColumn,
  DeclarationDefault,
  DeclarationFull,
} from '@/components/examples/blocks/declaration-demo';
import {
  PaymentColumn,
  PaymentDefault,
  PaymentFailure,
  PaymentFull,
  PaymentMethod,
  PaymentRedirecting,
  PaymentSuccess,
  PaymentWaived,
} from '@/components/examples/blocks/payment-demo';

import type { IBlock } from '@/registry/blocks/types';

export const CONSENT_PAYMENT_BLOCKS: IBlock[] = [
  {
    name: 'consent-capture',
    title: 'Consent Capture',
    screens: [
      { id: 'default', title: 'Default', component: ConsentCaptureDefault, height: 1000 },
      { id: 'column', title: 'Column layout', component: ConsentCaptureColumn, height: 1000 },
      { id: 'full', title: 'Full layout', component: ConsentCaptureFull, height: 1000 },
      {
        id: 'not-given',
        title: 'Consent not given',
        component: ConsentCaptureNotGiven,
        height: 1080,
      },
      { id: 'log', title: 'Consent log', component: ConsentCaptureLog, height: 960 },
      {
        id: 'data-sharing',
        title: 'Data sharing',
        component: ConsentCaptureDataSharing,
        height: 900,
      },
      { id: 'manage', title: 'Manage sharing', component: ConsentCaptureManage, height: 760 },
      { id: 'withdraw', title: 'Withdraw', component: ConsentCaptureWithdraw, height: 760 },
      { id: 'history', title: 'History', component: ConsentCaptureHistory, height: 800 },
    ],
  },
  {
    name: 'declaration',
    title: 'Declaration',
    screens: [
      { id: 'default', title: 'Default', component: DeclarationDefault, height: 860 },
      { id: 'column', title: 'Column layout', component: DeclarationColumn, height: 860 },
      { id: 'full', title: 'Full layout', component: DeclarationFull, height: 860 },
      {
        id: 'after-scroll',
        title: 'After reading',
        component: DeclarationAfterScroll,
        height: 860,
      },
    ],
  },
  {
    name: 'payment',
    title: 'Payment',
    screens: [
      { id: 'default', title: 'Summary', component: PaymentDefault, height: 820 },
      { id: 'column', title: 'Column layout', component: PaymentColumn, height: 820 },
      { id: 'full', title: 'Full layout', component: PaymentFull, height: 820 },
      { id: 'method', title: 'Method selection', component: PaymentMethod, height: 860 },
      { id: 'redirecting', title: 'Redirecting', component: PaymentRedirecting, height: 860 },
      { id: 'success', title: 'Success', component: PaymentSuccess, height: 960 },
      { id: 'failure', title: 'Failure', component: PaymentFailure, height: 920 },
      { id: 'waived', title: 'Fee waived', component: PaymentWaived, height: 900 },
    ],
  },
];
