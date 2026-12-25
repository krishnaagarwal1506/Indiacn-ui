'use client';

import { ChangeEvent, ComponentProps, FormEvent, useId, useState } from 'react';

import {
  type IInlineFrameProps,
  InlineFrame,
} from '@/components/blocks/inline-feedback/inline-frame';
import { focusInvalid } from '@/components/blocks/inline-feedback/utils';
import { FlowActions } from '@/components/blocks/portal-shell/flow-shell';
import { useAction } from '@/components/blocks/portal-shell/use-action';
import { Alert, AlertContent, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { FileUpload, type IUploadFile } from '@/components/ui/file-upload';
import { FormField } from '@/components/ui/form-field';
import { InputMessage } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';

import type { TInlineAnswer } from '@/components/blocks/inline-feedback/types';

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
  /**
   * Uploaded certificates. The app uploads them and keeps this list up to date. `onRemove` is
   * also called for each of them when the category changes to one with another certificate.
   */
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
    const next = categories.find(option => option.value === event.target.value);
    // A file uploaded for one certificate must not count for another.
    if (next?.certificate !== certificate) files.forEach(file => onRemove?.(file));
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

export type { ISocialCategory };
export { CategoryFeedback };
