import type { INotice, TNoticeKind } from '@/components/blocks/notice-board/types';

const KINDS: { value: TNoticeKind; label: string }[] = [
  { value: 'tender', label: 'Tender' },
  { value: 'recruitment', label: 'Recruitment' },
  { value: 'circular', label: 'Circular' },
  { value: 'public-notice', label: 'Public notice' },
];

const DATE = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

/** `2026-04-16` as `16 Apr 2026`. */
const formatDate = (date: string) => DATE.format(new Date(`${date}T00:00:00Z`));

/** Whether the last day has passed. Both dates are `YYYY-MM-DD`, so they compare as text. */
const isClosed = ({ closes }: INotice, today: string) => closes !== undefined && closes < today;

export { formatDate, isClosed, KINDS };
