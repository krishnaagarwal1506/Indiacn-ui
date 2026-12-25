'use client';

import { Eye, EyeOff } from 'lucide-react';
import { FormEvent, useState } from 'react';

import { FormField } from '@/components/ui/form-field';
import { Input, InputActionButton } from '@/components/ui/input';

interface IPasswordFieldProps {
  value: string;
  onValueChange: (value: string) => void;
  /** `new-password` when it is being chosen, so a password manager offers one. */
  autoComplete: 'current-password' | 'new-password';
  label?: string;
  error?: string;
  /** Id of more guidance, such as a list of rules. */
  'aria-describedby'?: string;
}

/** Password with a show or hide button. */
function PasswordField({
  value,
  onValueChange,
  autoComplete,
  label = 'Password',
  error,
  'aria-describedby': describedBy,
}: IPasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const toggleVisible = () => setVisible(shown => !shown);
  const handleChange = (event: FormEvent<HTMLInputElement>) =>
    onValueChange(event.currentTarget.value);

  return (
    <FormField
      label={label}
      size='l'
      required
      status={error ? 'error' : 'default'}
      helpText={error}
    >
      <Input
        type={visible ? 'text' : 'password'}
        autoComplete={autoComplete}
        autoCapitalize='none'
        spellCheck={false}
        aria-describedby={describedBy}
        value={value}
        onChange={handleChange}
        suffix={
          <InputActionButton
            aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
            onClick={toggleVisible}
            className='mobile:-mr-3 mobile:size-11'
          >
            {visible ? <Eye aria-hidden /> : <EyeOff aria-hidden />}
          </InputActionButton>
        }
      />
    </FormField>
  );
}

export { PasswordField };
