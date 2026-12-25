'use client';

import { ChangeEvent, FormEvent, useRef, useState } from 'react';

import { countApplications, GENERIC_ERROR } from '@/components/blocks/officer-dashboard/utils';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { ModalBody, ModalClose, ModalFooter } from '@/components/ui/modal';
import { Select } from '@/components/ui/select';

import type { IOfficer, TActionResult } from '@/components/blocks/officer-dashboard/types';

interface IAssignFormProps {
  ids: string[];
  officers: IOfficer[];
  onAssign: (ids: string[], officerId: string) => TActionResult | Promise<TActionResult>;
  onPendingChange: (pending: boolean) => void;
  onDone: (message: string) => void;
}

/** Chooses the officer. Lives inside the dialog, so it starts fresh each time. */
function AssignForm({ ids, officers, onAssign, onPendingChange, onDone }: IAssignFormProps) {
  const [officerId, setOfficerId] = useState('');
  const [missing, setMissing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const selectRef = useRef<HTMLSelectElement>(null);

  const handleOfficer = (event: ChangeEvent<HTMLSelectElement>) => {
    setOfficerId(event.target.value);
    setMissing(false);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (pending) return;
    const officer = officers.find(({ id }) => id === officerId);
    if (!officer) {
      setMissing(true);
      selectRef.current?.focus();
      return;
    }
    setPending(true);
    onPendingChange(true);
    setError(null);
    let result: TActionResult;
    try {
      result = await onAssign(ids, officer.id);
    } catch {
      result = { error: GENERIC_ERROR };
    }
    setPending(false);
    onPendingChange(false);
    if (result && 'error' in result) setError(result.error);
    else onDone(result?.message ?? `${countApplications(ids.length)} assigned to ${officer.name}.`);
  };

  return (
    <form noValidate onSubmit={handleSubmit} className='flex min-h-0 flex-col'>
      <ModalBody className='flex flex-col gap-4 py-5'>
        <FormField
          label='Officer'
          required
          status={missing ? 'error' : 'default'}
          helpText={missing ? 'Choose an officer' : undefined}
        >
          <Select
            ref={selectRef}
            value={officerId}
            onChange={handleOfficer}
            placeholder='Choose an officer'
          >
            {officers.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </Select>
        </FormField>
        {error && (
          <Alert status='error' type='system' live className='rounded-md px-4'>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
      </ModalBody>
      <ModalFooter>
        <ModalClose asChild>
          <Button
            type='button'
            variant='outline'
            color='neutral'
            disabled={pending}
            className='mobile:min-h-11'
          >
            Cancel
          </Button>
        </ModalClose>
        <Button type='submit' loading={pending} className='mobile:min-h-11'>
          Assign
        </Button>
      </ModalFooter>
    </form>
  );
}

export { AssignForm };
