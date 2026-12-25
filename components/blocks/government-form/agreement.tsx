'use client';

import { Checkbox, CheckboxContent, CheckboxField, CheckboxLabel } from '@/components/ui/checkbox';
import { InputMessage } from '@/components/ui/input';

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

export { Agreement };
