'use client';

import { useId, useState } from 'react';

import { DocumentRow } from '@/components/blocks/document-upload/document-row';
import { isUploaded } from '@/components/blocks/document-upload/utils';
import {
  type IJourneyProgressProps,
  JourneyProgress,
} from '@/components/blocks/journey-progress/journey-progress';
import { StepAlert, StepErrorSummary } from '@/components/blocks/journey-progress/step-alert';
import { FlowActions, FlowHeader, FlowShell } from '@/components/blocks/portal-shell/flow-shell';
import { SectionTitle } from '@/components/blocks/portal-shell/titles';
import { useAction } from '@/components/blocks/portal-shell/use-action';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Body2 } from '@/components/ui/typography';

import type {
  IDocumentRequirement,
  TDocumentStatus,
} from '@/components/blocks/document-upload/types';
import type { TStepFrame } from '@/components/blocks/journey-progress/journey-step';
import type { TActionResult } from '@/components/blocks/journey-progress/types';

/** "2 of 4 uploaded, 1 to check, 1 failed". Read out whenever it changes. */
function countSummary(documents: IDocumentRequirement[]) {
  const count = (status: TDocumentStatus) =>
    documents.filter(({ file }) => file?.status === status).length;
  const flagged = count('flagged');
  const failed = count('error');

  return [
    `${documents.filter(isUploaded).length} of ${documents.length} uploaded`,
    flagged > 0 && `${flagged} to check`,
    failed > 0 && `${failed} failed`,
  ]
    .filter(Boolean)
    .join(', ');
}

interface IDocumentUploadProps extends TStepFrame {
  documents: IDocumentRequirement[];
  /** Start sending the file, then update the document's `file` as it goes. */
  onUpload: (documentId: string, file: File) => void;
  /** Remove an uploaded file, or cancel one that is uploading. */
  onRemove: (documentId: string) => void;
  /** Called once every required document is in. Return a message if it failed. */
  onContinue: () => TActionResult | Promise<TActionResult>;
  /** Send a failed file again. Leave out to hide Retry. */
  onRetry?: (documentId: string) => void;
  /** Get the document from DigiLocker. Return a message if it failed. */
  onFetch?: (documentId: string) => TActionResult | Promise<TActionResult>;
  onBack?: () => void;
  /** Steps of the application, shown above the heading. */
  progress?: Pick<IJourneyProgressProps, 'steps' | 'current'>;
  /** Allowed types, as in the `accept` attribute. */
  accept?: string;
  maxSizeMB?: number;
  /** The same rule in words, shown in the file picker. */
  fileHint?: string;
  title?: string;
  description?: string;
  /** Text under the list, such as who checks the documents. */
  note?: string;
  focusOnMount?: boolean;
}

/** Checklist of documents to upload (UX4G Document Upload). */
function DocumentUpload({
  documents,
  onUpload,
  onRemove,
  onContinue,
  onRetry,
  onFetch,
  onBack,
  progress,
  accept = '.pdf,.jpg,.jpeg',
  maxSizeMB = 5,
  fileHint = 'PDF or JPG, up to 5 MB.',
  title = 'Upload documents',
  description = 'Upload the documents for your application. PDF or JPG, up to 5 MB each.',
  note,
  focusOnMount,
  ...frame
}: IDocumentUploadProps) {
  const baseId = useId();
  const [attempted, setAttempted] = useState(false);
  const { pending, error, run } = useAction();

  const uploading = documents.some(({ file }) => file?.status === 'uploading');
  const missing = documents.filter(
    document => document.required && !isUploaded(document) && document.file?.status !== 'uploading',
  );
  const uploadedCount = documents.filter(isUploaded).length;
  const complete = missing.length === 0 && !uploading;

  const fieldIdOf = ({ id }: IDocumentRequirement) => `${baseId}-${id}`;

  const handleContinue = () => {
    setAttempted(!complete);
    if (complete) void run(onContinue);
    else if (missing[0]) window.document.getElementById(fieldIdOf(missing[0]))?.focus();
  };

  return (
    <FlowShell size='l' {...frame}>
      {progress && <JourneyProgress {...progress} />}
      <FlowHeader title={title} description={description} focusOnMount={focusOnMount} />
      {complete && uploadedCount > 0 && (
        <StepAlert status='success' title='All required documents uploaded'>
          You can continue to the next step.
        </StepAlert>
      )}
      <section className='flex flex-col gap-4'>
        <div className='flex flex-col gap-2'>
          <div className='flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1'>
            <SectionTitle>Your documents</SectionTitle>
            <Body2 role='status' className='text-neutral-700'>
              {countSummary(documents)}
            </Body2>
          </div>
          <Progress value={uploadedCount} max={documents.length} aria-label='Documents uploaded' />
        </div>
        <ul role='list' className='m-0 flex list-none flex-col gap-3 p-0'>
          {documents.map(document => (
            <DocumentRow
              key={document.id}
              document={document}
              uploadId={fieldIdOf(document)}
              accept={accept}
              maxSizeMB={maxSizeMB}
              fileHint={fileHint}
              onUpload={onUpload}
              onRemove={onRemove}
              onRetry={onRetry}
              onFetch={onFetch}
            />
          ))}
        </ul>
        {note && <Body2 className='text-neutral-700'>{note}</Body2>}
      </section>
      {attempted &&
        (missing.length > 0 ? (
          <StepErrorSummary
            title='Upload these documents to continue'
            errors={missing.map(document => ({
              fieldId: fieldIdOf(document),
              message: document.title,
            }))}
          />
        ) : (
          uploading && (
            <StepAlert status='warning' title='A file is still uploading'>
              Wait for it to finish, or cancel it, then continue.
            </StepAlert>
          )
        ))}
      {error && (
        <StepAlert status='error' title='We could not save your documents'>
          {error}
        </StepAlert>
      )}
      <FlowActions>
        <Button type='button' size='l' loading={pending} onClick={handleContinue}>
          Continue
        </Button>
        {onBack && (
          <Button
            type='button'
            size='l'
            variant='outline'
            color='neutral'
            disabled={pending}
            onClick={onBack}
          >
            Back
          </Button>
        )}
      </FlowActions>
    </FlowShell>
  );
}

export type { IDocumentUploadProps };
export { DocumentUpload };
