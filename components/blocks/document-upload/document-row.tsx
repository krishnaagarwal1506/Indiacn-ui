'use client';

import { Circle, CircleAlert, CircleCheck, Loader, TriangleAlert } from 'lucide-react';
import { useRef, useState } from 'react';

import { isUploaded } from '@/components/blocks/document-upload/utils';
import { StepAlert } from '@/components/blocks/journey-progress/step-alert';
import { SubsectionTitle } from '@/components/blocks/portal-shell/titles';
import { useAction } from '@/components/blocks/portal-shell/use-action';
import { Button } from '@/components/ui/button';
import { FileUpload, FileUploadItem, type IUploadFile } from '@/components/ui/file-upload';
import { InputMessage } from '@/components/ui/input';
import { Tag } from '@/components/ui/tag';
import { Body2 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

import type { IDocumentRequirement } from '@/components/blocks/document-upload/types';
import type { TActionResult } from '@/components/blocks/journey-progress/types';

const DOCUMENT_ICONS = {
  uploading: { Icon: Loader, className: 'text-primary' },
  uploaded: { Icon: CircleCheck, className: 'text-success-icon' },
  flagged: { Icon: TriangleAlert, className: 'text-warning-icon' },
  error: { Icon: CircleAlert, className: 'text-error-icon' },
  none: { Icon: Circle, className: 'text-neutral-600' },
} as const;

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
  const { pending: fetching, error: fetchError, run } = useAction();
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
      {fetchError && !file && (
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

export { DocumentRow };
