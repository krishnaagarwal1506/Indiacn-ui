import { ReactNode } from 'react';

import type { IFlowShellProps } from '@/components/blocks/portal-shell/flow-shell';

/** Resolve with nothing when it worked, or with the message to show. */
type TActionResult = string | undefined | void;

interface IConsentDetail {
  label: string;
  value: ReactNode;
}

type TShellProps = Pick<IFlowShellProps, 'layout' | 'size' | 'aside' | 'header' | 'footer'>;

interface IConsentShared {
  /** Scheme or service the consent is for. */
  scheme?: string;
  /** Date the consent ends, already formatted. */
  validUntil?: ReactNode;
  /** How the date was worked out, such as "Today + 30 days". */
  validityNote?: string;
  /** Shows an Edit button beside the date. Open your own date picker. */
  onEditValidity?: () => void;
}

type TConsentStatus =
  | 'active'
  | 'shared'
  | 'partly-shared'
  | 'not-shared'
  | 'withdrawn'
  | 'expired';

export type { IConsentDetail, IConsentShared, TActionResult, TConsentStatus, TShellProps };
