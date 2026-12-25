type TNoticeKind = 'tender' | 'recruitment' | 'circular' | 'public-notice';

interface INotice {
  id: string;
  title: string;
  kind: TNoticeKind;
  /** Number on the document. */
  reference: string;
  department: string;
  /** `YYYY-MM-DD`. */
  published: string;
  href: string;
  /** Type and size of the file, such as `PDF, 240 KB`. */
  note: string;
  /** Last day to respond, as `YYYY-MM-DD`. Leave out when there is nothing to respond to. */
  closes?: string;
}

export type { INotice, TNoticeKind };
