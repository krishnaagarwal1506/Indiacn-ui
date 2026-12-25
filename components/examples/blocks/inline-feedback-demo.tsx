'use client';

import { useState } from 'react';

import { AadhaarFeedback } from '@/components/blocks/inline-feedback/aadhaar-feedback';
import {
  CategoryFeedback,
  type ISocialCategory,
} from '@/components/blocks/inline-feedback/category-feedback';
import {
  DocumentVerification,
  type IDocumentCheck,
} from '@/components/blocks/inline-feedback/document-verification';
import { IncomeFeedback } from '@/components/blocks/inline-feedback/income-feedback';
import { MobileFeedback } from '@/components/blocks/inline-feedback/mobile-feedback';
import { OfficerNote } from '@/components/blocks/inline-feedback/officer-note';
import { formatFileSize, type IUploadFile } from '@/components/ui/file-upload';
import { Body1 } from '@/components/ui/typography';

const CATEGORIES: ISocialCategory[] = [
  { value: 'general', label: 'General' },
  { value: 'sc', label: 'Scheduled Caste (SC)', certificate: 'caste certificate' },
  { value: 'st', label: 'Scheduled Tribe (ST)', certificate: 'tribe certificate' },
  {
    value: 'obc',
    label: 'Other Backward Class (OBC)',
    certificate: 'OBC certificate',
  },
];

const CHECKS: IDocumentCheck[] = [
  {
    id: 'format',
    label: 'File format and size are within limits',
    status: 'passed',
    date: '22 June 2026',
  },
  {
    id: 'clear',
    label: 'Document is readable and not blurred',
    status: 'passed',
    date: '25 June 2026',
  },
  { id: 'match', label: 'Figures match the income you declared', status: 'checking' },
];

const FAILED_CHECKS: IDocumentCheck[] = [
  CHECKS[0],
  {
    id: 'clear',
    label: 'Document is readable and not blurred',
    status: 'failed',
    date: '25 June 2026',
    message: 'The income figure cannot be read. Upload a clearer scan.',
  },
  { id: 'match', label: 'Figures match the income you declared', status: 'waiting' },
];

/** Send the value to your server here. Return `{ error }` to show a message. */
const noop = () => undefined;

export function InlineFeedbackIncome() {
  return <IncomeFeedback defaultValue={120000} onSubmit={noop} onBack={noop} />;
}

export function InlineFeedbackIncomeColumn() {
  return (
    <IncomeFeedback
      layout='column'
      aside={
        <div className='flex max-w-md flex-col gap-3'>
          <Body1 className='text-3xl leading-10 font-semibold'>Income certificate</Body1>
          <Body1>Apply online and track every step from your phone.</Body1>
        </div>
      }
      defaultValue={120000}
      onSubmit={noop}
      onBack={noop}
    />
  );
}

export function InlineFeedbackIncomeFull() {
  return <IncomeFeedback layout='full' defaultValue={120000} onSubmit={noop} onBack={noop} />;
}

export function InlineFeedbackMobile() {
  return <MobileFeedback defaultValue='98765' onSubmit={noop} onBack={noop} />;
}

export function InlineFeedbackAadhaar() {
  return <AadhaarFeedback onSubmit={noop} onBack={noop} />;
}

export function InlineFeedbackCategory() {
  const [files, setFiles] = useState<IUploadFile[]>([]);
  // Upload each file here, and update its status and progress.
  const handleAdded = (added: File[]) =>
    setFiles(
      added.map(file => ({
        id: file.name,
        name: file.name,
        status: 'uploaded' as const,
        description: formatFileSize(file.size),
      })),
    );
  const handleRemove = (file: IUploadFile) =>
    setFiles(current => current.filter(({ id }) => id !== file.id));

  return (
    <CategoryFeedback
      categories={CATEGORIES}
      defaultValue='sc'
      files={files}
      onFilesAdded={handleAdded}
      onRemove={handleRemove}
      onSubmit={noop}
      onBack={noop}
    />
  );
}

export function InlineFeedbackOfficerNote() {
  return (
    <OfficerNote
      officer='Revenue Inspector'
      date='12 April 2026, 11:34 AM'
      resubmitHref='#resubmit'
      onBack={noop}
    >
      Please send the income proof again with a clearer scan. The current file has glare on the row
      with the income figure. Send it within 5 working days to avoid delay.
    </OfficerNote>
  );
}

export function InlineFeedbackVerification() {
  return (
    <DocumentVerification
      documentName='income certificate'
      documentNote='PDF, 1.2 MB'
      checks={CHECKS}
      trackHref='#track'
      onBack={noop}
    />
  );
}

export function InlineFeedbackVerificationFailed() {
  return (
    <DocumentVerification
      documentName='income certificate'
      documentNote='PDF, 1.2 MB'
      checks={FAILED_CHECKS}
      trackHref='#track'
      uploadHref='#upload'
      onBack={noop}
    />
  );
}
