'use client';

/*
 * UX4G 3.4 Document Upload: a checklist of documents, each with its own file, and a count of
 * how many are in. The app owns the list and updates it as files upload.
 */

/** `flagged` is uploaded, but a quality check found a problem worth fixing. */
type TDocumentStatus = 'uploading' | 'uploaded' | 'flagged' | 'error';

interface IDocumentFile {
  name: string;
  status: TDocumentStatus;
  /** Percentage sent, while `uploading`. */
  progress?: number;
  /** Second line, such as "1.2 MB". For `error`, what went wrong. */
  description?: string;
  /** What the quality check found, for `flagged`. */
  warning?: string;
  /** Opens the uploaded file. */
  viewHref?: string;
}

interface IDocumentRequirement {
  id: string;
  title: string;
  required?: boolean;
  /** Which papers are accepted, or who needs this one. */
  hint?: string;
  /** Offer "Fetch from DigiLocker" for this document. Needs `onFetch`. */
  digilocker?: boolean;
  file?: IDocumentFile;
}

export type { IDocumentFile, IDocumentRequirement, TDocumentStatus };
