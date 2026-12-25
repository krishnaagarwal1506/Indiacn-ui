import { ReactNode } from 'react';

import type { TSlaStatus } from '@/components/ui/sla-progress';

type TApplicationStatus = 'active' | 'needs-action' | 'completed' | 'rejected';

interface ICitizenApplication {
  /** Reference number. Must be unique. */
  id: string;
  service: string;
  department: string;
  status: TApplicationStatus;
  /** 20px icon of the service. */
  icon?: ReactNode;
  /** Time left against the service limit, for an open application. */
  sla?: { label: string; statusLabel: string; status: TSlaStatus };
  /** Already formatted, such as "10 Apr 2026". */
  lastUpdated?: string;
  /** Dates of the certificate, once it is issued. */
  issued?: { on: string; validTill?: string };
  /** Shown when the row is opened. */
  details?: { label: string; value: ReactNode }[];
  /** What the citizen can do now, such as "Upload document". Shown with the details. */
  action?: { label: string; actionLabel: string; href: string };
  /** Adds a Track link. */
  trackHref?: string;
  /** Adds a Download link. */
  downloadHref?: string;
  /** Start with the details open. */
  defaultOpen?: boolean;
}

interface IPopularService {
  name: string;
  description: string;
  href: string;
}

/** Return an error to show it to the person. A rejected promise shows a general message. */
type TActionResult = void | { error: string };

export type { ICitizenApplication, IPopularService, TActionResult, TApplicationStatus };
