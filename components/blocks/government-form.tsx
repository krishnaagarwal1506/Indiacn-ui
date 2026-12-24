'use client';

import { ArrowLeft } from 'lucide-react';
import { ChangeEvent, ComponentProps, FocusEvent, FormEvent, useId, useState } from 'react';

import {
  type IJourneyProgressProps,
  type IStepError,
  JourneyProgress,
  StepAlert,
  StepErrorSummary,
  type TActionResult,
  type TStepFrame,
  useFocusInvalid,
  useStepAction,
} from '@/components/blocks/journey-progress';
import { FlowActions, FlowHeader, FlowShell } from '@/components/blocks/portal-shell';
import { Button } from '@/components/ui/button';
import { Checkbox, CheckboxContent, CheckboxField, CheckboxLabel } from '@/components/ui/checkbox';
import { DraftStatus, type TDraftStatus } from '@/components/ui/draft-status';
import { FormField, FormFieldGroup } from '@/components/ui/form-field';
import { Input, InputMessage } from '@/components/ui/input';
import { InputAadhaar, isValidAadhaar, maskAadhaar } from '@/components/ui/input-aadhaar';
import { Link } from '@/components/ui/link';
import {
  RadioGroup,
  RadioGroupContent,
  RadioGroupField,
  RadioGroupItem,
  RadioGroupLabel,
} from '@/components/ui/radio-group';
import { Select } from '@/components/ui/select';
import {
  Slider,
  SliderField,
  SliderHeader,
  SliderLabel,
  SliderValue,
} from '@/components/ui/slider';
import { Textarea } from '@/components/ui/textarea';

/*
 * UX4G 3.4 Government Form: the personal details step, with errors beside the fields, a summary
 * that links to them, and a success screen. Edit the fields and `validate` for your service.
 */

const MARITAL_STATUSES = [
  { value: 'single', label: 'Single' },
  { value: 'married', label: 'Married' },
  { value: 'divorced-or-widowed', label: 'Divorced or widowed' },
];

const MOBILE_LENGTH = 10;
const REASON_LENGTH = 300;
const INCOME_MAX = 8;
const INCOME_STEP = 0.1;

interface IGovernmentFormValues {
  /** Ten digits, without the country code. */
  mobile: string;
  email: string;
  /** Twelve digits. Personal data: send it over HTTPS and do not log it. */
  aadhaar: string;
  state: string;
  maritalStatus: string;
  reason: string;
  /** Annual income in lakh rupees. */
  income: number;
  confirmed: boolean;
  termsAccepted: boolean;
}

type TGovernmentFormField = keyof IGovernmentFormValues;
type TGovernmentFormErrors = Partial<Record<TGovernmentFormField, string>>;

const EMPTY_VALUES: IGovernmentFormValues = {
  mobile: '',
  email: '',
  aadhaar: '',
  state: '',
  maritalStatus: '',
  reason: '',
  income: 0,
  confirmed: false,
  termsAccepted: false,
};

/** The fields that can have an error, in the order they appear. */
const FIELD_ORDER = [
  'mobile',
  'email',
  'aadhaar',
  'state',
  'maritalStatus',
  'confirmed',
  'termsAccepted',
] as const;

/** The message for an Aadhaar number that is not complete or has a typing mistake. */
function aadhaarError(aadhaar: string) {
  if (aadhaar.length !== 12) return 'Aadhaar must be 12 digits.';
  return isValidAadhaar(aadhaar) ? undefined : 'Check the Aadhaar number: a digit looks wrong.';
}

/** The message for each field that needs a change. */
function validate(values: IGovernmentFormValues): TGovernmentFormErrors {
  return {
    mobile: /^\d{10}$/.test(values.mobile) ? undefined : 'Mobile number must be 10 digits.',
    email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email)
      ? undefined
      : 'Enter a valid email address, such as you@example.com.',
    aadhaar: aadhaarError(values.aadhaar),
    state: values.state ? undefined : 'Select your state of residence.',
    maritalStatus: values.maritalStatus ? undefined : 'Select your marital status.',
    confirmed: values.confirmed ? undefined : 'Confirm that the information is accurate.',
    termsAccepted: values.termsAccepted ? undefined : 'Accept the terms and conditions.',
  };
}

/** Digits of a mobile number, without a pasted +91 or leading 0. */
function toMobile(text: string) {
  const digits = text.replace(/\D/g, '');
  const local = digits.length > MOBILE_LENGTH ? digits.replace(/^(?:0|91)/, '') : digits;
  return local.slice(0, MOBILE_LENGTH);
}

/** Income as it is shown and read out. */
const formatIncome = (value: number) => `₹${value} lakh`;

/** Ref that focuses a field when it appears. */
const focusNode = (node: HTMLInputElement | null) => node?.focus();

interface IAadhaarControlProps
  extends Omit<ComponentProps<typeof InputAadhaar>, 'value' | 'onValueChange' | 'onBlur' | 'ref'> {
  value: string;
  onValueChange: (digits: string) => void;
  onBlur: () => void;
}

/** Aadhaar field that hides all but the last four digits once a complete number is entered. */
function AadhaarControl({ value, onValueChange, onBlur, ...props }: IAadhaarControlProps) {
  const [editing, setEditing] = useState(!isValidAadhaar(value));
  const [changing, setChanging] = useState(false);

  const handleBlur = () => {
    if (isValidAadhaar(value)) setEditing(false);
    onBlur();
  };
  const handleChange = () => {
    onValueChange('');
    setChanging(true);
    setEditing(true);
  };

  if (editing) {
    return (
      <InputAadhaar
        {...props}
        ref={changing ? focusNode : undefined}
        value={value}
        onValueChange={onValueChange}
        onBlur={handleBlur}
      />
    );
  }

  return (
    <div className='flex items-center gap-2'>
      <Input {...props} readOnly value={maskAadhaar(value)} />
      <Button
        type='button'
        variant='outline'
        aria-label='Change Aadhaar number'
        className='mobile:min-h-11 shrink-0'
        onClick={handleChange}
      >
        Change
      </Button>
    </div>
  );
}

interface IAgreementProps {
  id: string;
  name: string;
  label: string;
  checked: boolean;
  error: string | undefined;
  onCheckedChange: (checked: boolean) => void;
}

/** Required checkbox with its own error text. */
function Agreement({ id, name, label, checked, error, onCheckedChange }: IAgreementProps) {
  const errorId = `${id}-error`;
  const handleChange = (next: boolean | 'indeterminate') => onCheckedChange(next === true);

  return (
    <div className='flex flex-col'>
      <CheckboxField id={id} error={Boolean(error)}>
        <Checkbox
          name={name}
          checked={checked}
          aria-describedby={error ? errorId : undefined}
          onCheckedChange={handleChange}
        />
        <CheckboxContent>
          <CheckboxLabel required>{label}</CheckboxLabel>
        </CheckboxContent>
      </CheckboxField>
      {error && (
        <InputMessage id={errorId} status='error'>
          {error}
        </InputMessage>
      )}
    </div>
  );
}

interface IGovernmentFormProps extends TStepFrame {
  /** Name from the verified identity. It cannot be edited here. */
  fullName: string;
  /** Options of the State of residence list. */
  states: string[];
  /** Sends the form. Return a message if it failed; the answers stay in place. */
  onSubmit: (values: IGovernmentFormValues) => TActionResult | Promise<TActionResult>;
  /** Links of the success screen. */
  dashboardHref: string;
  applicationHref: string;
  /** Shows Save as draft. Report the outcome through `draftStatus`. */
  onSaveDraft?: (values: IGovernmentFormValues) => void;
  draftStatus?: TDraftStatus;
  /** When the draft was saved, already formatted, such as "3:14 PM". */
  draftTime?: string;
  /** Steps of the application, shown above the heading. */
  progress?: Pick<IJourneyProgressProps, 'steps' | 'current'>;
  /** Adds a Back link above the form. */
  backHref?: string;
  /** Where to correct the name, such as the UIDAI website. */
  nameUpdateHref?: string;
  title?: string;
  description?: string;
  successDescription?: string;
  /** Answers from a saved draft. */
  initialValues?: Partial<IGovernmentFormValues>;
  /** Screen to open. `errors` checks the answers at once and shows the summary. */
  initialStep?: 'form' | 'errors' | 'success';
  /** Check these fields at once, as if they had been left. */
  initialTouched?: TGovernmentFormField[];
  /** Message of a submission that failed before the page loaded. */
  initialError?: string;
  /** Moves focus to the heading. Set it when the form replaces another step on the page. */
  focusOnMount?: boolean;
}

/** Personal details form with validation (UX4G Government Form). */
function GovernmentForm({
  fullName,
  states,
  onSubmit,
  dashboardHref,
  applicationHref,
  onSaveDraft,
  draftStatus,
  draftTime,
  progress,
  backHref,
  nameUpdateHref,
  title = 'Personal information',
  description = 'Enter your details. We use them to verify your application.',
  successDescription = 'We will review it and contact you.',
  initialValues,
  initialStep = 'form',
  initialTouched,
  initialError,
  focusOnMount = false,
  ...frame
}: IGovernmentFormProps) {
  const baseId = useId();
  const [sent, setSent] = useState(initialStep === 'success');
  const [values, setValues] = useState<IGovernmentFormValues>(() => ({
    ...EMPTY_VALUES,
    ...initialValues,
  }));
  const [errors, setErrors] = useState<TGovernmentFormErrors>(() => {
    const all = validate({ ...EMPTY_VALUES, ...initialValues });
    if (initialStep === 'errors') return all;
    return Object.fromEntries((initialTouched ?? []).map(field => [field, all[field]]));
  });
  const [showSummary, setShowSummary] = useState(initialStep === 'errors');
  const { pending, error, run } = useStepAction(initialError);
  const { formRef, focusInvalid } = useFocusInvalid();

  const idOf = (field: TGovernmentFormField) => `${baseId}-${field}`;

  const setField = <TField extends TGovernmentFormField>(
    field: TField,
    value: IGovernmentFormValues[TField],
  ) => {
    const next = { ...values, [field]: value };
    setValues(next);
    // An error goes as soon as the answer is right, but a new one waits until the field is left.
    if (errors[field]) setErrors({ ...errors, [field]: validate(next)[field] });
  };

  /** Checks a field when it is left, unless it is still empty. */
  const checkField = (field: 'mobile' | 'email' | 'aadhaar') => {
    if (values[field]) setErrors({ ...errors, [field]: validate(values)[field] });
  };

  const handleMobile = (event: ChangeEvent<HTMLInputElement>) =>
    setField('mobile', toMobile(event.target.value));
  const handleText = (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => setField(event.target.name as 'email' | 'state' | 'reason', event.target.value);
  const handleBlur = (event: FocusEvent<HTMLInputElement>) =>
    checkField(event.target.name as 'mobile' | 'email');
  const handleAadhaar = (digits: string) => setField('aadhaar', digits);
  const handleAadhaarBlur = () => checkField('aadhaar');
  const handleMarital = (value: string) => setField('maritalStatus', value);
  const handleIncome = ([value]: number[]) => setField('income', value);
  const handleConfirmed = (checked: boolean) => setField('confirmed', checked);
  const handleTerms = (checked: boolean) => setField('termsAccepted', checked);
  const handleSaveDraft = () => onSaveDraft?.(values);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const found = validate(values);
    const hasErrors = FIELD_ORDER.some(field => found[field]);
    setErrors(found);
    setShowSummary(hasErrors);
    if (hasErrors) {
      focusInvalid();
      return;
    }
    if (await run(() => onSubmit(values))) setSent(true);
  };

  const summary: IStepError[] = FIELD_ORDER.flatMap(field => {
    const message = errors[field];
    if (!message) return [];
    // A radio group is not focusable itself, so its link goes to the first radio.
    const fieldId = field === 'maritalStatus' ? `${idOf(field)}-0` : idOf(field);
    return [{ fieldId, message }];
  });

  /** State props shared by the text fields. */
  const fieldState = (field: TGovernmentFormField, hint?: string) => ({
    status: errors[field] ? ('error' as const) : ('default' as const),
    helpText: errors[field] ?? hint,
  });

  if (sent) {
    return (
      <FlowShell {...frame}>
        <FlowHeader
          key='success'
          tone='success'
          title='Application sent'
          description={successDescription}
          focusOnMount={initialStep !== 'success'}
        />
        <FlowActions>
          <Button asChild size='l'>
            <a href={applicationHref}>View application</a>
          </Button>
          <Button asChild size='l' variant='outline'>
            <a href={dashboardHref}>Back to dashboard</a>
          </Button>
        </FlowActions>
      </FlowShell>
    );
  }

  return (
    <FlowShell {...frame}>
      {backHref && (
        <Link
          href={backHref}
          size='s'
          prefixIcon={<ArrowLeft aria-hidden />}
          className='mobile:min-h-11 w-fit'
        >
          Back
        </Link>
      )}
      {progress && <JourneyProgress {...progress} hasError={showSummary && summary.length > 0} />}
      {draftStatus && <DraftStatus status={draftStatus} time={draftTime} />}
      <FlowHeader title={title} description={description} focusOnMount={focusOnMount} />
      {showSummary && summary.length > 0 && (
        <StepErrorSummary
          title={
            summary.length === 1
              ? '1 field needs your attention'
              : `${summary.length} fields need your attention`
          }
          errors={summary}
        />
      )}
      <form ref={formRef} noValidate className='flex flex-col gap-6' onSubmit={handleSubmit}>
        <FormField
          label='Full name'
          helpText={
            nameUpdateHref ? (
              <>
                From your Aadhaar.{' '}
                <Link href={nameUpdateHref} external underline='always' className='text-inherit'>
                  Update it with UIDAI
                </Link>
              </>
            ) : (
              'From your Aadhaar.'
            )
          }
        >
          <Input readOnly value={fullName} />
        </FormField>
        <FormField required label='Mobile number' {...fieldState('mobile')}>
          <Input
            id={idOf('mobile')}
            name='mobile'
            type='tel'
            inputMode='numeric'
            autoComplete='tel-national'
            placeholder='98765 43210'
            value={values.mobile}
            onChange={handleMobile}
            onBlur={handleBlur}
          />
        </FormField>
        <FormField required label='Email address' {...fieldState('email')}>
          <Input
            id={idOf('email')}
            name='email'
            type='email'
            autoComplete='email'
            placeholder='you@example.com'
            value={values.email}
            onChange={handleText}
            onBlur={handleBlur}
          />
        </FormField>
        <FormField
          required
          label='Aadhaar number'
          {...fieldState('aadhaar', 'Twelve digits. Only the last four stay visible.')}
        >
          <AadhaarControl
            id={idOf('aadhaar')}
            value={values.aadhaar}
            onValueChange={handleAadhaar}
            onBlur={handleAadhaarBlur}
          />
        </FormField>
        <FormField required label='State of residence' {...fieldState('state')}>
          <Select
            id={idOf('state')}
            name='state'
            autoComplete='address-level1'
            placeholder='Select a state'
            value={values.state}
            onChange={handleText}
          >
            {states.map(state => (
              <option key={state} value={state}>
                {state}
              </option>
            ))}
          </Select>
        </FormField>
        <FormFieldGroup required legend='Your marital status' {...fieldState('maritalStatus')}>
          <RadioGroup
            required
            aria-label='Your marital status'
            error={Boolean(errors.maritalStatus)}
            value={values.maritalStatus}
            onValueChange={handleMarital}
          >
            {MARITAL_STATUSES.map(({ value, label }, index) => (
              <RadioGroupField
                key={value}
                id={`${idOf('maritalStatus')}-${index}`}
                className='mobile:min-h-11 mobile:items-center'
              >
                <RadioGroupItem value={value} />
                <RadioGroupContent>
                  <RadioGroupLabel>{label}</RadioGroupLabel>
                </RadioGroupContent>
              </RadioGroupField>
            ))}
          </RadioGroup>
        </FormFieldGroup>
        <FormField optional label='Brief reason for application'>
          <Textarea
            showCount
            name='reason'
            maxLength={REASON_LENGTH}
            value={values.reason}
            onChange={handleText}
          />
        </FormField>
        <SliderField
          size='m'
          min={0}
          max={INCOME_MAX}
          step={INCOME_STEP}
          formatValue={formatIncome}
          value={[values.income]}
          onValueChange={handleIncome}
        >
          <SliderHeader>
            <SliderLabel required>Annual income</SliderLabel>
            <SliderValue />
          </SliderHeader>
          <Slider />
        </SliderField>
        <Agreement
          id={idOf('confirmed')}
          name='confirmed'
          label='I confirm that the information above is accurate and authorise verification.'
          checked={values.confirmed}
          error={errors.confirmed}
          onCheckedChange={handleConfirmed}
        />
        <Agreement
          id={idOf('termsAccepted')}
          name='termsAccepted'
          label='I accept the terms and conditions.'
          checked={values.termsAccepted}
          error={errors.termsAccepted}
          onCheckedChange={handleTerms}
        />
        {error && (
          <StepAlert status='error' title='We could not send your application'>
            {`${error} Your answers are still here.`}
          </StepAlert>
        )}
        <FlowActions>
          <Button type='submit' size='l' loading={pending}>
            Continue
          </Button>
          {onSaveDraft && (
            <Button
              type='button'
              size='l'
              variant='outline'
              disabled={pending}
              loading={draftStatus === 'saving'}
              onClick={handleSaveDraft}
            >
              Save as draft
            </Button>
          )}
        </FlowActions>
      </form>
    </FlowShell>
  );
}

export type { IGovernmentFormProps, IGovernmentFormValues, TGovernmentFormField };
export { GovernmentForm };
