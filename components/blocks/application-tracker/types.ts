import type { TJourneyTimelineStatus } from '@/components/ui/journey-timeline';
import type { TSlaStatus } from '@/components/ui/sla-progress';

/** What a server action may return. `error` is shown to the person. */
interface ITrackerActionResult {
  error?: string;
}

type TTrackerTone = 'neutral' | 'primary' | 'warning' | 'success' | 'error' | 'info';

interface ITrackerSla {
  /** Share of the time limit used, 0 to 100. */
  value: number;
  /** The time left in words, such as "8 days left". */
  label: string;
  status?: TSlaStatus;
}

interface ITrackerStage {
  title: string;
  /** Date and time in words. Say when it is an estimate, such as "Expected 22 Apr 2026". */
  date: string;
  status: TJourneyTimelineStatus;
  description?: string;
  /** Deadline or sub-status, such as "11 days remaining". */
  note?: string;
}

export type { ITrackerActionResult, ITrackerSla, ITrackerStage, TTrackerTone };
