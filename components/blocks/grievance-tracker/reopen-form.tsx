'use client';

import { ChangeEvent, FormEvent, useId, useState } from 'react';

import { TrackerActions } from '@/components/blocks/application-tracker/tracker-card';
import { TrackerNotice } from '@/components/blocks/application-tracker/tracker-notice';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

/*
 * UX4G 3.4 Status Tracker / Grievance Status Tracker. UX4G draws six separate pages; here the
 * overview, timeline, officer and escalation pages are tabs of one page, and a resolved
 * grievance asks for feedback, which leads to the reopen form.
 */

const REMARKS_MAX = 500;

interface IReopenFormProps {
  reasons: string[];
  pending: boolean;
  onSubmit: (reason: string, remarks: string) => void;
  onCancel: () => void;
  error?: string;
}

/** Reason and remarks. Nothing is sent until "Confirm reopen". */
function ReopenForm({ reasons, pending, error, onSubmit, onCancel }: IReopenFormProps) {
  const [reason, setReason] = useState('');
  const [remarks, setRemarks] = useState('');
  const [showError, setShowError] = useState(false);
  const reasonId = useId();
  const invalid = showError && !reason;

  const handleReason = (event: ChangeEvent<HTMLSelectElement>) => setReason(event.target.value);
  const handleRemarks = (event: ChangeEvent<HTMLTextAreaElement>) => setRemarks(event.target.value);
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!reason) {
      setShowError(true);
      document.getElementById(reasonId)?.focus();
      return;
    }
    onSubmit(reason, remarks.trim());
  };

  return (
    <form noValidate onSubmit={handleSubmit} className='flex flex-col gap-6'>
      <FormField
        required
        label='Reason for reopening'
        status={invalid ? 'error' : 'default'}
        helpText={invalid && 'Choose a reason.'}
      >
        <Select id={reasonId} placeholder='Choose a reason' value={reason} onChange={handleReason}>
          {reasons.map(option => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </Select>
      </FormField>
      <FormField optional label='Additional remarks'>
        <Textarea
          showCount
          size='s'
          maxLength={REMARKS_MAX}
          value={remarks}
          onChange={handleRemarks}
          placeholder='Describe why the issue needs to be reopened'
        />
      </FormField>
      {error && <TrackerNotice live status='error' statusLabel={false} title={error} />}
      <TrackerActions>
        <Button type='submit' loading={pending}>
          Confirm reopen
        </Button>
        <Button type='button' variant='text' disabled={pending} onClick={onCancel}>
          Cancel
        </Button>
      </TrackerActions>
    </form>
  );
}

export { ReopenForm };
