'use client';

import { ArrowLeft, Check, Clock, Eye, FileText, IndianRupee, LoaderCircle, X } from 'lucide-react';
import {
  ChangeEvent,
  ComponentProps,
  FormEvent,
  ReactNode,
  useCallback,
  useId,
  useRef,
  useState,
} from 'react';

import {
  FlowActions,
  FlowHeader,
  FlowShell,
  type IFlowShellProps,
  SectionTitle,
} from '@/components/blocks/portal-shell';
import { Alert, AlertContent, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { FileUpload, type IUploadFile } from '@/components/ui/file-upload';
import { FormField } from '@/components/ui/form-field';
import { Input, InputActionButton, InputMessage } from '@/components/ui/input';
import { InputAadhaar, isValidAadhaar, maskAadhaar } from '@/components/ui/input-aadhaar';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Select } from '@/components/ui/select';
import { Tag } from '@/components/ui/tag';
import { Body2, Label1, Label2 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 pattern "Feedback & Communication / Inline Feedback & Status": six
 * separate frames that show feedback next to the thing it is about. They are
 * a valid amount, a mobile number error, an Aadhaar hint, an upload that a
 * choice asks for, a note from an officer, and live document checks.
 *
 * Every message sits in an element that is always on the page, so a screen
 * reader hears it change. UX4G shows and hides whole Aadhaar numbers; here a
 * complete number is masked as soon as the field loses focus.
 */

const ACTION_FAILED = 'Something went wrong. Please try again.';
const MOBILE_LENGTH = 10;
const AMOUNT_LENGTH = 10;

/** What a callback may answer. `error` is shown next to the field. */
interface IInlineActionResult {
  error?: string;
}

type TInlineAnswer = IInlineActionResult | void | Promise<IInlineActionResult | void>;

/** Props every frame takes: the page around it and the way back. */
interface IInlineFrameProps
  extends Pick<IFlowShellProps, 'layout' | 'aside' | 'header' | 'footer'> {
  /** Shows a Back button. */
  onBack?: () => void;
  /** Move focus to the heading. Set it when this screen replaces another one. */
  focusOnMount?: boolean;
}

/** Runs one action at a time and keeps its pending state and error. */
function useAction() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();
  const busy = useRef(false);

  const run = useCallback(async (action: () => TInlineAnswer) => {
    if (busy.current) return;
    busy.current = true;
    setPending(true);
    setError(undefined);
    const answer = await Promise.resolve()
      .then(action)
      .catch(() => ({ error: ACTION_FAILED }));
    busy.current = false;
    setPending(false);
    setError(answer?.error);
  }, []);
  const clearError = useCallback(() => setError(undefined), []);

  return { pending, error, run, clearError };
}

interface IInlineFrameInnerProps extends IInlineFrameProps {
  title: string;
  description: string;
  children: ReactNode;
}

/** Page, Back button and heading of a frame. */
function InlineFrame({
  title,
  description,
  children,
  onBack,
  focusOnMount,
  ...shell
}: IInlineFrameInnerProps) {
  return (
    <FlowShell {...shell}>
      {onBack && (
        <Button
          variant='text'
          prefixIcon={<ArrowLeft aria-hidden />}
          onClick={onBack}
          className='mobile:min-h-11 -ml-4 self-start'
        >
          Back
        </Button>
      )}
      <FlowHeader focusOnMount={focusOnMount} title={title} description={description} />
      {children}
    </FlowShell>
  );
}

/** Message under a field. It stays on the page, so a new text is read out. */
function FieldFeedback({ children }: { children: ReactNode }) {
  return (
    <Label2
      role='status'
      className='text-[length:inherit] leading-[inherit] font-normal tracking-normal'
    >
      {children}
    </Label2>
  );
}

/** Focuses the first field marked invalid once React has drawn the error. */
function focusInvalid(form: HTMLFormElement) {
  requestAnimationFrame(() =>
    form.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid="true"] input')?.focus(),
  );
}

interface IIncomeFeedbackProps extends IInlineFrameProps {
  /** Called with the amount in rupees. */
  onSubmit: (amount: number) => TInlineAnswer;
  defaultValue?: number;
  title?: string;
  description?: string;
}

/** Annual income, with a confirmation while the amount is valid. */
function IncomeFeedback({
  onSubmit,
  defaultValue,
  title = 'Enter your annual income',
  description = 'Enter your total annual household income to check if you are eligible.',
  ...frame
}: IIncomeFeedbackProps) {
  const [digits, setDigits] = useState(defaultValue === undefined ? '' : String(defaultValue));
  const [editing, setEditing] = useState(false);
  const [checked, setChecked] = useState(false);
  const { pending, error, run, clearError } = useAction();

  const valid = digits !== '' && Number(digits) > 0;
  const grouped = digits && Number(digits).toLocaleString('en-IN');
  const problem = error ?? (checked && !valid ? 'Enter your income in rupees' : undefined);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setDigits(event.target.value.replace(/\D/g, '').slice(0, AMOUNT_LENGTH));
    clearError();
  };
  const handleFocus = () => setEditing(true);
  const handleBlur = () => {
    setEditing(false);
    if (digits) setChecked(true);
  };
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setChecked(true);
    if (valid) void run(() => onSubmit(Number(digits)));
    else focusInvalid(event.currentTarget);
  };

  return (
    <InlineFrame title={title} description={description} {...frame}>
      <form noValidate onSubmit={handleSubmit} className='flex flex-col gap-6'>
        <FormField
          required
          label='Annual income (₹)'
          status={problem ? 'error' : valid ? 'success' : 'default'}
          helpText={
            <FieldFeedback>
              {problem ??
                (valid
                  ? `Amount format looks correct: ₹${grouped}`
                  : 'Use numbers only, without commas')}
            </FieldFeedback>
          }
        >
          <Input
            inputMode='numeric'
            autoComplete='off'
            prefixIcon={<IndianRupee aria-hidden />}
            // Commas would move the caret while typing, so they appear afterwards.
            value={editing ? digits : grouped}
            onChange={handleChange}
            onFocus={handleFocus}
            onBlur={handleBlur}
          />
        </FormField>
        <FlowActions>
          <Button type='submit' loading={pending}>
            Continue
          </Button>
        </FlowActions>
      </form>
    </InlineFrame>
  );
}

interface IMobileFeedbackProps extends IInlineFrameProps {
  /** Called with the ten digits. Send the OTP here. */
  onSubmit: (mobile: string) => TInlineAnswer;
  defaultValue?: string;
}

/** Mobile number, with an error once the citizen leaves the field. */
function MobileFeedback({ onSubmit, defaultValue = '', ...frame }: IMobileFeedbackProps) {
  const [digits, setDigits] = useState(defaultValue);
  const [checked, setChecked] = useState(defaultValue !== '');
  const { pending, error, run, clearError } = useAction();

  const valid = /^[6-9]\d{9}$/.test(digits);
  const problem = error ?? (checked && !valid ? 'Enter a valid 10-digit number' : undefined);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setDigits(event.target.value.replace(/\D/g, '').slice(0, MOBILE_LENGTH));
    clearError();
  };
  const handleBlur = () => {
    if (digits) setChecked(true);
  };
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setChecked(true);
    if (valid) void run(() => onSubmit(digits));
    else focusInvalid(event.currentTarget);
  };

  return (
    <InlineFrame
      title='Enter your mobile number'
      description='We will send an OTP and updates to this number.'
      {...frame}
    >
      <form noValidate onSubmit={handleSubmit} className='flex flex-col gap-6'>
        <FormField
          required
          label='Mobile number'
          status={problem ? 'error' : 'default'}
          helpText={<FieldFeedback>{problem ?? 'Enter 10 digits, without +91'}</FieldFeedback>}
        >
          <Input
            type='tel'
            inputMode='numeric'
            autoComplete='tel-national'
            value={digits}
            onChange={handleChange}
            onBlur={handleBlur}
          />
        </FormField>
        <FlowActions>
          <Button type='submit' loading={pending}>
            Verify
          </Button>
        </FlowActions>
      </form>
    </InlineFrame>
  );
}

interface IAadhaarFeedbackProps extends IInlineFrameProps {
  /** Called with the twelve digits. Do not store or log them on the page. */
  onSubmit: (aadhaar: string) => TInlineAnswer;
}

/** Aadhaar number with a hint, masked once it is complete and the field loses focus. */
function AadhaarFeedback({ onSubmit, ...frame }: IAadhaarFeedbackProps) {
  const [digits, setDigits] = useState('');
  const [masked, setMasked] = useState(false);
  const [reopened, setReopened] = useState(false);
  const [checked, setChecked] = useState(false);
  const { pending, error, run, clearError } = useAction();

  const valid = isValidAadhaar(digits);
  const problem =
    error ?? (checked && !valid ? 'Enter a valid 12-digit Aadhaar number' : undefined);

  const handleValue = (next: string) => {
    setDigits(next);
    clearError();
  };
  const handleBlur = () => {
    if (!digits) return;
    setChecked(true);
    setMasked(valid);
  };
  const handleEdit = () => {
    setReopened(true);
    setMasked(false);
  };
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setChecked(true);
    if (valid) void run(() => onSubmit(digits));
    else focusInvalid(event.currentTarget);
  };

  return (
    <InlineFrame
      title='Identity verification'
      description='Enter your Aadhaar number to fill in your personal details.'
      {...frame}
    >
      <form noValidate onSubmit={handleSubmit} className='flex flex-col gap-6'>
        <FormField
          required
          label='Aadhaar number'
          status={problem ? 'error' : 'default'}
          helpText={
            <FieldFeedback>
              {problem ?? 'Enter 12 digits. We will fill in your name and address.'}
            </FieldFeedback>
          }
        >
          {masked ? (
            <Input
              readOnly
              value={maskAadhaar(digits)}
              suffix={
                <InputActionButton
                  aria-label='Show and edit Aadhaar number'
                  onClick={handleEdit}
                  className='mobile:size-11 size-8'
                >
                  <Eye aria-hidden />
                </InputActionButton>
              }
            />
          ) : (
            <InputAadhaar
              value={digits}
              onValueChange={handleValue}
              onBlur={handleBlur}
              // Only after the citizen asked to edit, so focus is not lost with the button.
              autoFocus={reopened}
            />
          )}
        </FormField>
        <FlowActions>
          <Button type='submit' loading={pending}>
            Continue
          </Button>
        </FlowActions>
      </form>
    </InlineFrame>
  );
}

interface ISocialCategory {
  value: string;
  label: string;
  /** Certificate this category needs, such as `caste certificate`. */
  certificate?: string;
}

interface ICategoryFeedbackProps
  extends IInlineFrameProps,
    Pick<ComponentProps<typeof FileUpload>, 'onFilesAdded' | 'onRemove' | 'onRetry'> {
  categories: ISocialCategory[];
  onSubmit: (category: string) => TInlineAnswer;
  /** Uploaded certificates. The app uploads them and keeps this list up to date. */
  files?: IUploadFile[];
  defaultValue?: string;
  maxSizeMB?: number;
}

const NO_FILES: IUploadFile[] = [];

/** Social category. A category that needs a certificate shows a note and an upload field. */
function CategoryFeedback({
  categories,
  onSubmit,
  files = NO_FILES,
  defaultValue = '',
  maxSizeMB = 5,
  onFilesAdded,
  onRemove,
  onRetry,
  ...frame
}: ICategoryFeedbackProps) {
  const uploadId = useId();
  const [value, setValue] = useState(defaultValue);
  const [checked, setChecked] = useState(false);
  const { pending, error, run, clearError } = useAction();

  const category = categories.find(option => option.value === value);
  const certificate = category?.certificate;
  const uploading = files.some(({ status }) => status === 'uploading');
  const uploaded = files.some(({ status }) => status === 'uploaded');
  const missingCategory = checked && !category;
  const missingFile = checked && certificate !== undefined && !uploaded;

  const handleChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setValue(event.target.value);
    setChecked(false);
    clearError();
  };
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setChecked(true);
    if (category && (!certificate || uploaded)) void run(() => onSubmit(value));
    else focusInvalid(event.currentTarget);
  };

  return (
    <InlineFrame
      title='Category details'
      description='Select your social category as it is in government records.'
      {...frame}
    >
      <form noValidate onSubmit={handleSubmit} className='flex flex-col gap-6'>
        <FormField
          required
          label='Social category'
          status={missingCategory ? 'error' : 'default'}
          helpText={missingCategory && 'Select your social category'}
        >
          <Select value={value} onChange={handleChange} placeholder='Select a category'>
            {categories.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </FormField>
        {/* Always on the page, so the note is read out when a category brings it up. */}
        <div role='status' className='empty:hidden'>
          {category && certificate && (
            <Alert type='system' status='info' className='rounded-lg px-4'>
              <AlertContent className='flex-col gap-1'>
                <AlertTitle>One more document is needed</AlertTitle>
                <AlertDescription>
                  You selected {category.label}. Upload your {certificate} to continue.
                </AlertDescription>
              </AlertContent>
            </Alert>
          )}
        </div>
        {certificate && (
          <div data-invalid={missingFile} className='flex flex-col gap-2'>
            <Label htmlFor={uploadId} className='block first-letter:uppercase'>
              {certificate} (required)
            </Label>
            <FileUpload
              id={uploadId}
              accept='.pdf,.jpg,.jpeg,.png'
              maxSizeMB={maxSizeMB}
              hint={`File type: PDF, JPG or PNG. Max size: ${maxSizeMB} MB`}
              error={
                missingFile
                  ? uploading
                    ? 'Wait for the upload to finish'
                    : `Upload your ${certificate}`
                  : undefined
              }
              files={files}
              onFilesAdded={onFilesAdded}
              onRemove={onRemove}
              onRetry={onRetry}
            />
          </div>
        )}
        <div role='alert' className='empty:hidden'>
          {error && <InputMessage status='error'>{error}</InputMessage>}
        </div>
        <FlowActions>
          <Button type='submit' loading={pending}>
            Continue
          </Button>
        </FlowActions>
      </form>
    </InlineFrame>
  );
}

interface IOfficerNoteProps extends IInlineFrameProps {
  /** Role of the officer, such as `Revenue Inspector`. */
  officer: string;
  /** Date and time to show. */
  date: string;
  /** What the officer wrote. */
  children: ReactNode;
  /** Page where the documents can be sent again. */
  resubmitHref: string;
}

/** A note from the officer who reviews the application. */
function OfficerNote({ officer, date, children, resubmitHref, ...frame }: IOfficerNoteProps) {
  return (
    <InlineFrame
      title='Note from the reviewing officer'
      description='Read the note and send the documents again.'
      {...frame}
    >
      <Alert type='system' status='warning' className='items-start rounded-lg px-4'>
        <AlertContent className='flex-col gap-2'>
          <AlertTitle>
            {officer}, {date}
          </AlertTitle>
          <AlertDescription>{children}</AlertDescription>
        </AlertContent>
      </Alert>
      <FlowActions>
        <Button asChild>
          <a href={resubmitHref}>Resubmit documents</a>
        </Button>
      </FlowActions>
    </InlineFrame>
  );
}

type TDocumentCheckStatus = 'waiting' | 'checking' | 'passed' | 'failed';

interface IDocumentCheck {
  id: string;
  label: string;
  status: TDocumentCheckStatus;
  /** When it finished. */
  date?: string;
  /** Why it failed, and what to do. */
  message?: string;
}

const CHECK_STYLES = {
  waiting: {
    text: 'Waiting',
    color: 'neutral',
    disc: 'bg-neutral-subtle text-neutral',
    Icon: Clock,
  },
  checking: {
    text: 'Checking',
    color: 'primary',
    disc: 'bg-primary-50 text-primary-800',
    Icon: LoaderCircle,
  },
  passed: {
    text: 'Passed',
    color: 'success',
    disc: 'bg-success text-success-foreground',
    Icon: Check,
  },
  failed: { text: 'Failed', color: 'error', disc: 'bg-error text-error-foreground', Icon: X },
} as const;

/** One check with its result. */
function DocumentCheckRow({ check: { label, status, date, message } }: { check: IDocumentCheck }) {
  const { text, color, disc, Icon } = CHECK_STYLES[status];

  return (
    <li className='flex items-start gap-3 py-3'>
      <div
        aria-hidden
        className={cn('flex size-8 shrink-0 items-center justify-center rounded-full', disc)}
      >
        <Icon className={cn('size-4', status === 'checking' && 'motion-safe:animate-spin')} />
      </div>
      <div className='flex min-w-0 flex-1 flex-col gap-1'>
        <Label1 className='text-neutral'>{label}</Label1>
        {date && <Body2 className='text-neutral-700'>{date}</Body2>}
        {message && <Body2 className='text-error-text'>{message}</Body2>}
      </div>
      <Tag color={color}>{text}</Tag>
    </li>
  );
}

interface IDocumentVerificationProps extends IInlineFrameProps {
  documentName: string;
  /** Checks in order. Update them as the server reports each result. */
  checks: IDocumentCheck[];
  /** Type and size, such as `PDF, 1.2 MB`. */
  documentNote?: string;
  /** Page that tracks the application. */
  trackHref?: string;
  /** Page where the document can be uploaded again. Shown when a check fails. */
  uploadHref?: string;
}

/** Live checks of an uploaded document. */
function DocumentVerification({
  documentName,
  checks,
  documentNote,
  trackHref,
  uploadHref,
  ...frame
}: IDocumentVerificationProps) {
  const done = checks.filter(({ status }) => status === 'passed' || status === 'failed').length;
  const failed = checks.some(({ status }) => status === 'failed');
  const finished = done === checks.length;
  const summary = failed
    ? ({ text: 'Action needed', color: 'error' } as const)
    : finished
      ? ({ text: 'Verified', color: 'success' } as const)
      : ({ text: 'Verifying', color: 'primary' } as const);

  return (
    <InlineFrame
      title={`Verification of your ${documentName}`}
      description={
        finished
          ? 'All checks are finished.'
          : 'We are checking your document. Each step below updates when it is done. Keep this page open until all checks finish.'
      }
      {...frame}
    >
      <section className='flex flex-col gap-4 rounded-lg border border-neutral-200 p-4'>
        <div className='flex flex-wrap items-center justify-between gap-3'>
          <div className='flex min-w-0 items-center gap-3'>
            <FileText aria-hidden className='text-primary size-6 shrink-0' />
            <div className='flex min-w-0 flex-col'>
              <SectionTitle className='text-base first-letter:uppercase'>
                {documentName}
              </SectionTitle>
              {documentNote && <Body2 className='text-neutral-700'>{documentNote}</Body2>}
            </div>
          </div>
          <Tag variant='filled' color={summary.color}>
            {summary.text}
          </Tag>
        </div>
        <div className='flex flex-col gap-2'>
          <Progress
            value={done}
            max={checks.length}
            aria-label={`${documentName} verification`}
            aria-valuetext={`${done} of ${checks.length} checks finished`}
          />
          <Body2 role='status' className='text-neutral-700'>
            {done} of {checks.length} checks finished
            {failed && '. A check has failed.'}
          </Body2>
        </div>
        <ul role='list' className='flex flex-col divide-y divide-neutral-200'>
          {checks.map(check => (
            <DocumentCheckRow key={check.id} check={check} />
          ))}
        </ul>
      </section>
      {(trackHref || (failed && uploadHref)) && (
        <FlowActions>
          {failed && uploadHref && (
            <Button asChild>
              <a href={uploadHref}>Upload again</a>
            </Button>
          )}
          {trackHref && (
            <Button asChild variant={failed && uploadHref ? 'outline' : 'filled'}>
              <a href={trackHref}>Track status</a>
            </Button>
          )}
        </FlowActions>
      )}
    </InlineFrame>
  );
}

export type {
  IDocumentCheck,
  IInlineActionResult,
  IInlineFrameProps,
  ISocialCategory,
  TDocumentCheckStatus,
};
export {
  AadhaarFeedback,
  CategoryFeedback,
  DocumentVerification,
  IncomeFeedback,
  MobileFeedback,
  OfficerNote,
};
