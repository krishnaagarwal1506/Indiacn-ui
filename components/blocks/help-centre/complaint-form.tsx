'use client';

import { ChangeEvent, FormEvent, useCallback, useId, useState } from 'react';

import { ActionError } from '@/components/blocks/help-centre/help-parts';
import { FlowActions, FlowHeader } from '@/components/blocks/portal-shell/flow-shell';
import { useAction } from '@/components/blocks/portal-shell/use-action';
import { Alert, AlertContent, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { Link } from '@/components/ui/link';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

import type {
  IComplaint,
  IComplaintResult,
  IScreenProps,
  TAnswer,
} from '@/components/blocks/help-centre/types';

const DESCRIPTION_MAX = 1000;

type TComplaintField = keyof IComplaint;

const COMPLAINT_FIELDS: TComplaintField[] = ['subject', 'category', 'description'];

const COMPLAINT_ERRORS: Record<TComplaintField, string> = {
  subject: 'Enter a subject.',
  category: 'Select a category.',
  description: 'Describe what happened.',
};

const EMPTY_COMPLAINT: IComplaint = { subject: '', category: '', description: '' };

interface IComplaintFormProps extends IScreenProps {
  categories: string[];
  onSubmit: (complaint: IComplaint) => TAnswer<IComplaintResult>;
  onCancel: () => void;
  onDone: () => void;
  note?: string;
}

/** Complaint about the portal, and its reference number once it is sent. */
function ComplaintForm({
  categories,
  onSubmit,
  onCancel,
  onDone,
  note = 'Report an issue with this portal.',
  focusOnMount,
}: IComplaintFormProps) {
  const formId = useId();
  const [value, setValue] = useState(EMPTY_COMPLAINT);
  const [showErrors, setShowErrors] = useState(false);
  const [sent, setSent] = useState<IComplaintResult>();
  const { pending, error, run } = useAction();

  const missing = showErrors ? COMPLAINT_FIELDS.filter(field => !value[field].trim()) : [];
  const fieldId = (field: TComplaintField) => `${formId}-${field}`;
  const fieldProps = (field: TComplaintField) => ({
    required: true,
    status: missing.includes(field) ? ('error' as const) : ('default' as const),
    helpText: missing.includes(field) ? COMPLAINT_ERRORS[field] : undefined,
  });

  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      const { name, value: next } = event.target;
      setValue(current => ({ ...current, [name]: next }));
    },
    [],
  );
  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const first = COMPLAINT_FIELDS.find(field => !value[field].trim());
    setShowErrors(first !== undefined);
    if (first) {
      document.getElementById(fieldId(first))?.focus();
      return;
    }
    const done = await run(() =>
      onSubmit({
        subject: value.subject.trim(),
        category: value.category,
        description: value.description.trim(),
      }),
    );
    if (done) setSent(done.result ?? {});
  };

  if (sent) {
    return (
      <>
        <FlowHeader
          focusOnMount
          tone='success'
          title='Complaint submitted'
          description={
            sent.reference
              ? `Your reference number is ${sent.reference}. Keep it to ask about your complaint.`
              : 'We have received your complaint.'
          }
        />
        <FlowActions>
          <Button onClick={onDone}>Back to help centre</Button>
        </FlowActions>
      </>
    );
  }

  return (
    <>
      <FlowHeader focusOnMount={focusOnMount} title='File a complaint' description={note} />
      {missing.length > 0 && (
        <Alert type='system' status='error' className='rounded-lg px-4'>
          <AlertContent className='flex-col gap-1'>
            <AlertTitle>Check these fields</AlertTitle>
            <ul role='list' className='flex flex-col'>
              {missing.map(field => (
                <li key={field}>
                  <Link href={`#${fieldId(field)}`} size='s' underline='always'>
                    {COMPLAINT_ERRORS[field]}
                  </Link>
                </li>
              ))}
            </ul>
          </AlertContent>
        </Alert>
      )}
      <form noValidate onSubmit={handleSubmit} className='flex flex-col gap-5'>
        <FormField label='Subject' {...fieldProps('subject')}>
          <Input
            id={fieldId('subject')}
            name='subject'
            value={value.subject}
            onChange={handleChange}
            maxLength={120}
            placeholder='Briefly describe the issue'
          />
        </FormField>
        <FormField label='Category' {...fieldProps('category')}>
          <Select
            id={fieldId('category')}
            name='category'
            value={value.category}
            onChange={handleChange}
            placeholder='Select a category'
          >
            {categories.map(category => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField label='Description' {...fieldProps('description')}>
          <Textarea
            id={fieldId('description')}
            name='description'
            value={value.description}
            onChange={handleChange}
            maxLength={DESCRIPTION_MAX}
            showCount
            placeholder='Tell us what happened, when, and what you expected'
          />
        </FormField>
        <ActionError>{error}</ActionError>
        <FlowActions>
          <Button type='submit' loading={pending}>
            Submit complaint
          </Button>
          <Button variant='outline' onClick={onCancel} disabled={pending} type='button'>
            Cancel
          </Button>
        </FlowActions>
      </form>
    </>
  );
}

export { ComplaintForm };
