'use client';

import {
  Check,
  CircleAlert,
  CloudUpload,
  File as FileIcon,
  RotateCcw,
  ScanLine,
  X,
} from 'lucide-react';
import {
  ChangeEvent,
  ComponentProps,
  DragEvent,
  MouseEvent,
  ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';

import { Button, BUTTON_VARIANTS } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Spinner } from '@/components/ui/spinner';
import { Body1, Body2, Body3, Label1 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 file upload. Panel: 256px minimum height, 1.25rem padding, 0.5rem
 * radius, 2px border: dashed primary at rest, solid primary on the primary-50 tint
 * while dragging or scanning, solid error on the error-50 tint after a problem.
 * Rows: 0.75rem 1rem padding, 1px neutral-200 border, 0.25rem radius, 24px icons
 * in 32px boxes, 16px semibold name, 14px description, 8px progress bar.
 *
 * Departures:
 * - The Upload button is the label of a real file input, so it works before the
 *   script loads and there is one tab stop. 3.4 also makes the panel focusable,
 *   which repeats the same action.
 * - Error text is the error text role (800 step); 3.4's 600 step on the error
 *   tint misses 4.5:1.
 * - The file list stays visible while scanning; 3.4 hides it.
 * - Added, finished and rejected files are announced.
 */

type TUploadStatus = 'uploading' | 'uploaded' | 'error';

interface IUploadFile {
  /** Stable key, unique in the list. */
  id: string;
  name: string;
  status: TUploadStatus;
  /** Percentage sent, 0 to 100, while `uploading`. */
  progress?: number;
  /** Second line, such as the size. For `error`, say what went wrong. */
  description?: string;
}

interface IFileRejection {
  file: File;
  reason: 'type' | 'size';
  message: string;
}

const DEFAULT_LABELS = {
  heading: 'Drop file here',
  scanHeading: 'Upload or scan document',
  dragging: 'Drop file here',
  or: 'Or',
  upload: 'Upload',
  scan: 'Scan',
  scanning: 'Scanning',
  addMore: 'Add more files',
  list: 'Selected files',
  uploaded: 'Uploaded',
  retry: 'Retry',
  remove: (name: string) => `Remove ${name}`,
  cancel: (name: string) => `Cancel upload of ${name}`,
  retryFile: (name: string) => `Retry ${name}`,
  progress: (name: string) => `Uploading ${name}`,
  typeNotAllowed: (extension: string) => `File type not allowed: ${extension || 'unknown'}`,
  tooLarge: (maxSizeMB: number) => `File too large. Max size: ${maxSizeMB} MB`,
};

type TFileUploadLabels = typeof DEFAULT_LABELS;

const NO_FILES: IUploadFile[] = [];

const BYTES_PER_KB = 1024;
const BYTES_PER_MB = BYTES_PER_KB * BYTES_PER_KB;

/** File size in KB or MB, as UX4G shows it. */
function formatFileSize(bytes: number) {
  return bytes >= BYTES_PER_MB
    ? `${(bytes / BYTES_PER_MB).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / BYTES_PER_KB))} KB`;
}

/** Lower-case extension with its dot, or an empty string. */
const extensionOf = (name: string) =>
  name.includes('.') ? `.${name.split('.').pop()?.toLowerCase()}` : '';

/** Same rules as the `accept` attribute: extensions, MIME types and `image/*`. */
function matchesAccept(file: File, accept?: string) {
  const rules = (accept ?? '')
    .split(',')
    .map(rule => rule.trim().toLowerCase())
    .filter(Boolean);
  if (rules.length === 0) return true;

  const type = file.type.toLowerCase();
  return rules.some(rule => {
    if (rule === '*/*') return true;
    if (rule.startsWith('.')) return extensionOf(file.name) === rule;
    if (rule.endsWith('/*')) return type.startsWith(rule.slice(0, -1));
    return type === rule;
  });
}

interface IFileUploadItemProps extends Omit<ComponentProps<'li'>, 'children'> {
  file: IUploadFile;
  onRemove?: (file: IUploadFile) => void;
  onRetry?: (file: IUploadFile) => void;
  labels?: Partial<TFileUploadLabels>;
}

/** One file: uploading with a progress bar, uploaded, or failed with a retry. */
function FileUploadItem({
  className,
  file,
  onRemove,
  onRetry,
  labels,
  ...props
}: IFileUploadItemProps) {
  const text = { ...DEFAULT_LABELS, ...labels };
  const { name, status, description } = file;
  const progress = Math.round(Math.min(100, Math.max(0, file.progress ?? 0)));
  const isError = status === 'error';

  const handleRemove = () => onRemove?.(file);
  const handleRetry = () => onRetry?.(file);

  return (
    <li
      data-slot='file-upload-item'
      data-status={status}
      className={cn(
        'bg-neutral-0 flex flex-col gap-3 rounded-xs border border-neutral-200 px-4 py-3',
        className,
      )}
      {...props}
    >
      <div className='mobile:flex-wrap flex w-full items-center gap-3'>
        <div
          aria-hidden
          className={cn(
            'flex size-8 shrink-0 items-center justify-center [&>svg]:size-6',
            isError ? 'text-error-text' : 'text-neutral-700',
          )}
        >
          {isError ? <CircleAlert /> : <FileIcon />}
        </div>
        <div className='flex min-w-0 flex-1 flex-col'>
          <Body1
            title={name}
            className={cn(
              'truncate font-semibold tracking-normal',
              status === 'uploading' && 'text-neutral',
              status === 'uploaded' && 'text-success-text',
              isError && 'text-error-text',
            )}
          >
            {name}
          </Body1>
          {description && (
            <Body2
              className={cn(
                'tracking-normal wrap-break-word',
                isError ? 'text-error-text' : 'text-neutral-500 dark:text-neutral-600',
              )}
            >
              {description}
            </Body2>
          )}
        </div>
        {status === 'uploaded' && (
          <div className='flex size-8 shrink-0 items-center justify-center'>
            <div className='bg-success text-success-foreground flex size-6 items-center justify-center rounded-full'>
              <Check aria-hidden className='size-4' />
              <Label1 className='sr-only'>{text.uploaded}</Label1>
            </div>
          </div>
        )}
        {isError && onRetry && (
          <Button
            size='s'
            variant='text'
            prefixIcon={<RotateCcw aria-hidden />}
            aria-label={text.retryFile(name)}
            onClick={handleRetry}
            // Its own line on small screens, so the name and error keep their width.
            className='mobile:order-last mobile:w-full'
          >
            {text.retry}
          </Button>
        )}
        {onRemove && (
          <Button
            iconButton
            size='s'
            variant='text'
            color='neutral'
            aria-label={status === 'uploading' ? text.cancel(name) : text.remove(name)}
            onClick={handleRemove}
          >
            <X aria-hidden className='size-6' />
          </Button>
        )}
      </div>
      {status === 'uploading' && (
        <div className='flex w-full items-center gap-3'>
          <Progress
            value={progress}
            aria-label={text.progress(name)}
            className='bg-neutral-subtle min-w-0 flex-1 motion-reduce:[&>div]:transition-none'
          />
          <Body3 aria-hidden className='text-neutral'>
            {progress}%
          </Body3>
        </div>
      )}
    </li>
  );
}

interface IFileUploadProps
  extends Omit<ComponentProps<'div'>, 'children' | 'id' | 'onDrop' | 'title'> {
  /** The files to list. The app owns this state and updates it as it uploads. */
  files?: IUploadFile[];
  /** Files that passed the type and size checks. Start the upload here. */
  onFilesAdded?: (files: File[]) => void;
  /** Files that failed a check. They are also shown in the list. */
  onFilesRejected?: (rejections: IFileRejection[]) => void;
  /** Remove or cancel a listed file. Leave out to hide the button. */
  onRemove?: (file: IUploadFile) => void;
  /** Try a failed upload again. Leave out to hide the button. */
  onRetry?: (file: IUploadFile) => void;
  /** Adds a Scan button. */
  onScan?: () => void;
  /** Show the scanning state. */
  scanning?: boolean;
  /** Allowed types, as in the `accept` attribute: `.pdf,image/*`. */
  accept?: string;
  /** Largest file allowed, in MB. */
  maxSizeMB?: number;
  /** Allow more than one file. */
  multiple?: boolean;
  disabled?: boolean;
  /** Text under the heading. Say which types and sizes are allowed. */
  hint?: ReactNode;
  /** A problem with the whole field. Replaces the hint and turns the panel red. */
  error?: ReactNode;
  /** Id of the file input, for a `<Label htmlFor>`. */
  id?: string;
  name?: string;
  required?: boolean;
  /** Replace any of the English texts. */
  labels?: Partial<TFileUploadLabels>;
}

/**
 * File picker with drag and drop (UX4G 3.4 File Upload).
 *
 * It checks type and size and shows the state of each file. Sending the files is
 * up to the app: take them from `onFilesAdded` and keep `files` up to date. The
 * checks help the user and are not a security control, so check again on the server.
 */
function FileUpload({
  className,
  files = NO_FILES,
  onFilesAdded,
  onFilesRejected,
  onRemove,
  onRetry,
  onScan,
  scanning = false,
  accept,
  maxSizeMB = 5,
  multiple = false,
  disabled = false,
  hint,
  error,
  id,
  name,
  required,
  labels,
  ...props
}: IFileUploadProps) {
  const text = { ...DEFAULT_LABELS, ...labels };
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = `${inputId}-hint`;

  const inputRef = useRef<HTMLInputElement>(null);
  const liveRef = useRef<HTMLDivElement>(null);
  const statuses = useRef<Map<string, TUploadStatus> | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [rejections, setRejections] = useState<(IFileRejection & { id: string })[]>([]);
  const rejectionCount = useRef(0);

  const locked = disabled || scanning;
  const hasError = Boolean(error) || rejections.length > 0;
  const isActive = isDragging || scanning;

  const announce = (message: string) => {
    if (liveRef.current) liveRef.current.textContent = message;
  };

  // Read out files that finish or fail, but not the ones already there on mount.
  useEffect(() => {
    const previous = statuses.current;
    const changes = files.filter(
      file => previous && file.status !== 'uploading' && previous.get(file.id) !== file.status,
    );
    statuses.current = new Map(files.map(file => [file.id, file.status]));
    if (changes.length === 0) return;

    announce(
      changes
        .map(file =>
          file.status === 'error'
            ? [file.name, file.description].filter(Boolean).join(': ')
            : `${file.name}: ${text.uploaded}`,
        )
        .join('. '),
    );
  }, [files, text.uploaded]);

  const addFiles = (picked: File[]) => {
    const candidates = multiple ? picked : picked.slice(0, 1);
    if (candidates.length === 0) return;

    const accepted: File[] = [];
    const rejected: IFileRejection[] = [];
    for (const file of candidates) {
      if (!matchesAccept(file, accept)) {
        const message = text.typeNotAllowed(extensionOf(file.name));
        rejected.push({ file, reason: 'type', message });
      } else if (file.size > maxSizeMB * BYTES_PER_MB) {
        rejected.push({ file, reason: 'size', message: text.tooLarge(maxSizeMB) });
      } else {
        accepted.push(file);
      }
    }

    // A new pick replaces earlier rejections, as in UX4G.
    setRejections(
      rejected.map(rejection => {
        rejectionCount.current += 1;
        return { ...rejection, id: `rejected-${rejectionCount.current}` };
      }),
    );
    if (rejected.length > 0) {
      announce(rejected.map(({ file, message }) => `${file.name}: ${message}`).join('. '));
      onFilesRejected?.(rejected);
    }
    if (accepted.length > 0) onFilesAdded?.(accepted);
  };

  const openPicker = () => inputRef.current?.click();

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    addFiles(Array.from(event.target.files ?? []));
  };

  // Clear the last pick, so choosing the same file again still fires a change.
  const handleInputClick = (event: MouseEvent<HTMLInputElement>) => {
    event.currentTarget.value = '';
  };

  // Always cancelled, or a file dropped on a disabled panel would open in the tab.
  const handleDragOver = (event: DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = locked ? 'none' : 'copy';
    if (!locked) setIsDragging(true);
  };

  // Also fires when the pointer moves onto the panel's own content; ignore that.
  const handleDragLeave = (event: DragEvent) => {
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
    setIsDragging(false);
  };

  const handleDrop = (event: DragEvent) => {
    event.preventDefault();
    setIsDragging(false);
    if (!locked) addFiles(Array.from(event.dataTransfer.files));
  };

  // The pressed button leaves with its row, so move focus to the picker.
  const handleRemove = (file: IUploadFile) => {
    onRemove?.(file);
    inputRef.current?.focus();
  };

  const handleRejectionRemove = (item: IUploadFile) => {
    setRejections(current => current.filter(rejection => rejection.id !== item.id));
    inputRef.current?.focus();
  };

  const uploadLabel = (
    <label
      htmlFor={inputId}
      data-disabled={disabled ? '' : undefined}
      className={cn(
        BUTTON_VARIANTS({ variant: 'outline', color: 'primary', size: 'm' }),
        'group-has-[[data-slot=file-upload-input]:focus-visible]/upload:shadow-focus-ring group-has-[[data-slot=file-upload-input]:focus-visible]/upload:outline-2 group-has-[[data-slot=file-upload-input]:focus-visible]/upload:outline-transparent',
        onScan && 'flex-1',
      )}
    >
      <CloudUpload aria-hidden />
      {text.upload}
    </label>
  );

  return (
    <div
      data-slot='file-upload'
      className={cn('group/upload relative flex w-full flex-col gap-4', className)}
      {...props}
    >
      <input
        ref={inputRef}
        type='file'
        data-slot='file-upload-input'
        id={inputId}
        name={name}
        accept={accept}
        multiple={multiple}
        required={required}
        disabled={locked}
        aria-describedby={hint || error ? hintId : undefined}
        aria-invalid={hasError || undefined}
        className='sr-only'
        onClick={handleInputClick}
        onChange={handleChange}
      />

      <div
        data-slot='file-upload-panel'
        data-state={scanning ? 'scanning' : isDragging ? 'dragging' : hasError ? 'error' : 'idle'}
        className={cn(
          'flex min-h-64 flex-col items-center justify-center rounded-md border-2 p-5 text-center',
          isActive
            ? 'border-primary bg-primary-50 border-solid'
            : hasError
              ? 'border-error bg-error-50 border-solid'
              : 'border-primary bg-neutral-0 border-dashed',
          disabled && 'border-neutral-300 bg-neutral-50',
        )}
        onDragEnter={handleDragOver}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {isActive ? (
          // Drag events must not end when the pointer crosses this text.
          <div className='pointer-events-none flex flex-col items-center gap-6'>
            {scanning && <Spinner decorative variant='split' size='m' />}
            <Label1 className='text-neutral text-base leading-5 font-bold tracking-normal'>
              {scanning ? text.scanning : text.dragging}
            </Label1>
          </div>
        ) : (
          <div className='flex w-full flex-col items-center gap-6 py-6'>
            <div
              aria-hidden
              className={cn(
                'flex size-8 items-center justify-center [&>svg]:size-6',
                disabled ? 'text-neutral-500' : hasError ? 'text-error' : 'text-primary',
              )}
            >
              {hasError ? <CircleAlert /> : <CloudUpload />}
            </div>
            <div className={cn('flex w-full flex-col items-center', onScan ? 'gap-6' : 'gap-3')}>
              <div className='flex w-full flex-col items-center gap-2'>
                <Label1 className='text-neutral text-base leading-5 font-bold tracking-normal'>
                  {onScan ? text.scanHeading : text.heading}
                </Label1>
                {(hint || error) && (
                  <Body2
                    id={hintId}
                    className={cn(
                      'max-w-[340px] tracking-normal',
                      hasError ? 'text-error-text' : 'text-neutral-700',
                    )}
                  >
                    {error || hint}
                  </Body2>
                )}
              </div>
              {onScan ? (
                <div className='flex w-full gap-4 max-md:flex-col'>
                  {uploadLabel}
                  <Button
                    className='flex-1'
                    disabled={disabled}
                    prefixIcon={<ScanLine aria-hidden />}
                    onClick={onScan}
                  >
                    {text.scan}
                  </Button>
                </div>
              ) : (
                <>
                  <div className='flex w-full items-center gap-2'>
                    <div className='bg-neutral-subtle h-px flex-1' />
                    <Body2 className='tracking-normal text-neutral-700'>{text.or}</Body2>
                    <div className='bg-neutral-subtle h-px flex-1' />
                  </div>
                  {uploadLabel}
                </>
              )}
            </div>
          </div>
        )}
      </div>

      <div ref={liveRef} role='status' className='sr-only' />

      {(files.length > 0 || rejections.length > 0) && (
        <ul role='list' aria-label={text.list} className='flex list-none flex-col gap-3 p-0'>
          {files.map(file => (
            <FileUploadItem
              key={file.id}
              file={file}
              labels={labels}
              onRemove={onRemove && handleRemove}
              onRetry={onRetry}
            />
          ))}
          {rejections.map(({ id: rejectionId, file, message }) => (
            <FileUploadItem
              key={rejectionId}
              file={{ id: rejectionId, name: file.name, status: 'error', description: message }}
              labels={labels}
              onRemove={handleRejectionRemove}
              onRetry={openPicker}
            />
          ))}
        </ul>
      )}

      {multiple && files.length > 0 && !locked && (
        <button
          type='button'
          className='text-primary focus-visible:shadow-focus-ring w-fit cursor-pointer rounded-xs text-base leading-6 hover:underline focus-visible:outline-hidden'
          onClick={openPicker}
        >
          + {text.addMore}
        </button>
      )}
    </div>
  );
}

export type {
  IFileRejection,
  IFileUploadItemProps,
  IFileUploadProps,
  IUploadFile,
  TFileUploadLabels,
  TUploadStatus,
};

export { FileUpload, FileUploadItem, formatFileSize };
