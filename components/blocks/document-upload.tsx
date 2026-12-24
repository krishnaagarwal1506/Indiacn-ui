'use client';

import { Circle, CircleAlert, CircleCheck, Loader, TriangleAlert } from 'lucide-react';
import { useId, useRef, useState } from 'react';

import {
  type IJourneyProgressProps,
  JourneyProgress,
  StepAlert,
  StepErrorSummary,
  type TActionResult,
  type TStepFrame,
  useStepAction,
} from '@/components/blocks/journey-progress';
import {
  FlowActions,
  FlowHeader,
  FlowShell,
  SectionTitle,
  SubsectionTitle,
} from '@/components/blocks/portal-shell';
import { Button } from '@/components/ui/button';
import { FileUpload, FileUploadItem, type IUploadFile } from '@/components/ui/file-upload';
import { InputMessage } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Tag } from '@/components/ui/tag';
import { Body2 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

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

/** Whether a file is in, even one worth replacing. */
const isUploaded = ({ file }: IDocumentRequirement) =>
  file?.status === 'uploaded' || file?.status === 'flagged';

const DOCUMENT_ICONS = {
  uploading: { Icon: Loader, className: 'text-primary' },
  uploaded: { Icon: CircleCheck, className: 'text-success-icon' },
  flagged: { Icon: TriangleAlert, className: 'text-warning-icon' },
  error: { Icon: CircleAlert, className: 'text-error-icon' },
  none: { Icon: Circle, className: 'text-neutral-600' },
} as const;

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

interface IDocumentRowProps {
  document: IDocumentRequirement;
  uploadId: string;
  accept: string;
  maxSizeMB: number;
  fileHint: string;
  onUpload: (documentId: string, file: File) => void;
  onRemove: (documentId: string) => void;
  onRetry?: (documentId: string) => void;
  onFetch?: (documentId: string) => TActionResult | Promise<TActionResult>;
}

/** One document of the checklist. The file picker opens inside the row. */
function DocumentRow({
  document,
  uploadId,
  accept,
  maxSizeMB,
  fileHint,
  onUpload,
  onRemove,
  onRetry,
  onFetch,
}: IDocumentRowProps) {
  const { id, title, required, hint, digilocker, file } = document;
  const [picking, setPicking] = useState(false);
  const { pending: fetching, error: fetchError, run } = useStepAction();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const panelId = `${uploadId}-panel`;

  const uploading = file?.status === 'uploading';
  const uploaded = isUploaded(document);
  const { Icon, className: iconClass } = DOCUMENT_ICONS[file?.status ?? 'none'];

  const item: IUploadFile | undefined = file && {
    id,
    name: file.name,
    status: file.status === 'flagged' ? 'uploaded' : file.status,
    progress: file.progress,
    description: file.description,
  };

  const togglePicker = () => setPicking(open => !open);
  const handleFiles = ([picked]: File[]) => {
    onUpload(id, picked);
    setPicking(false);
    // The picker goes away, so keep the reader on this document.
    titleRef.current?.focus();
  };
  const handleRemove = () => {
    onRemove(id);
    titleRef.current?.focus();
  };
  const handleRetry = () => onRetry?.(id);
  const handleFetch = () => void run(() => onFetch?.(id));

  return (
    <li className='flex min-w-0 flex-col gap-3 rounded-md border border-neutral-200 p-4'>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <div className='flex min-w-0 flex-1 basis-56 items-start gap-3'>
          <Icon aria-hidden className={cn('mt-0.5 size-5 shrink-0', iconClass)} />
          <div className='flex min-w-0 flex-col gap-1'>
            <div className='flex flex-wrap items-center gap-2'>
              <SubsectionTitle
                ref={titleRef}
                tabIndex={-1}
                className='focus-visible:shadow-focus-ring rounded-xs focus-visible:outline-hidden'
              >
                {title}
              </SubsectionTitle>
              <Tag size='s' color={required ? 'error' : 'neutral'}>
                {required ? 'Required' : 'Optional'}
              </Tag>
            </div>
            {hint && <Body2 className='text-neutral-700'>{hint}</Body2>}
          </div>
        </div>
        {!uploading && (
          <div className='mobile:w-full mobile:[&>*]:min-h-11 mobile:[&>*]:flex-1 flex flex-wrap gap-2'>
            {uploaded && file?.viewHref && (
              <Button asChild variant='outline'>
                <a href={file.viewHref} aria-label={`View ${title}`}>
                  View
                </a>
              </Button>
            )}
            <Button
              id={uploadId}
              type='button'
              variant={uploaded ? 'outline' : 'filled'}
              aria-label={`${uploaded ? 'Re-upload' : 'Upload'} ${title}`}
              aria-expanded={picking}
              aria-controls={picking ? panelId : undefined}
              onClick={togglePicker}
            >
              {uploaded ? 'Re-upload' : 'Upload'}
            </Button>
            {!uploaded && digilocker && onFetch && (
              <Button
                type='button'
                variant='outline'
                loading={fetching}
                aria-label={`Fetch ${title} from DigiLocker`}
                onClick={handleFetch}
              >
                Fetch from DigiLocker
              </Button>
            )}
          </div>
        )}
      </div>
      {item && (
        <ul role='list' aria-label={`${title} file`} className='m-0 list-none p-0'>
          <FileUploadItem
            file={item}
            onRemove={handleRemove}
            onRetry={onRetry ? handleRetry : undefined}
          />
        </ul>
      )}
      {file?.status === 'flagged' && (
        <InputMessage status='warning' className='mt-0'>
          {file.warning ?? 'This file may be hard to read. Upload a clearer copy if you can.'}
        </InputMessage>
      )}
      {fetchError && (
        <StepAlert status='error' title='Could not fetch from DigiLocker'>
          {fetchError}
        </StepAlert>
      )}
      {picking && !uploading && (
        <div id={panelId} role='group' aria-label={`Choose a file for ${title}`}>
          <FileUpload
            accept={accept}
            maxSizeMB={maxSizeMB}
            hint={fileHint}
            onFilesAdded={handleFiles}
          />
        </div>
      )}
    </li>
  );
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
  const { pending, error, run } = useStepAction();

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

export type { IDocumentFile, IDocumentRequirement, IDocumentUploadProps, TDocumentStatus };
export { DocumentUpload };
