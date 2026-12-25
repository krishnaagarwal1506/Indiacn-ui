import type { IDocumentRequirement } from '@/components/blocks/document-upload/types';

/** Whether a file is in, even one worth replacing. */
const isUploaded = ({ file }: IDocumentRequirement) =>
  file?.status === 'uploaded' || file?.status === 'flagged';

export { isUploaded };
