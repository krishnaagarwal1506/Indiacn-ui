'use client';

import { cloneElement, ComponentProps, ReactElement, ReactNode, useId } from 'react';

import { InputMessage, type TInputSize, type TInputStatus } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 form field: a label, a control and a helper line in one column with a 4px gap
 * (`ux4g-input-container`, gap-row-2xs). The helper line is the shared InputMessage, which has
 * a 4px margin of its own, so the column gap is only set between label and control.
 *
 * Departures from 3.4:
 * - The label is the shared Label (14/20) at every size, as in the other IndiaCN form docs;
 *   3.4 uses 12px at s and m.
 * - The required mark is the error text colour. 3.4 uses `text-warning`, which is 2.4:1 on
 *   white, below AA.
 * - 3.4 leaves the ids to the page. Here the field makes them and links the label and the
 *   helper text to the control. 3.4 also groups fields with bare divs; FormFieldGroup is a
 *   `fieldset` with a `legend`, so the group has a name.
 */

/** Props a `FormField` hands to its control. */
interface IFormFieldControlProps {
  id: string;
  'aria-describedby': string | undefined;
  'aria-invalid': true | undefined;
  required: boolean | undefined;
  disabled: boolean | undefined;
}

/** What `FormField` reads from, and sets on, an element child. */
type TControlElementProps = Partial<IFormFieldControlProps> & {
  size?: TInputSize;
  status?: TInputStatus;
};

interface IFormFieldProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** Visible label of the control. */
  label: ReactNode;
  /**
   * One control, which receives the id, description and state props; or a function that
   * receives those props, for a control that is not the direct child.
   */
  children: ReactElement<TControlElementProps> | ((control: IFormFieldControlProps) => ReactNode);
  /** Guidance or the validation message, shown under the control in the colour of `status`. */
  helpText?: ReactNode;
  /** `error` also marks the control invalid. Passed on to IndiaCN controls. */
  status?: TInputStatus;
  /** Size of the control and the helper text. Passed on to IndiaCN controls. */
  size?: TInputSize;
  /** Marks the label with an asterisk and makes the control required. */
  required?: boolean;
  /** Adds "(optional)" to the label. Ignored when `required`. */
  optional?: boolean;
  /** Replaces the "(optional)" text, for example with a translation. */
  optionalLabel?: string;
  disabled?: boolean;
}

/** Whether a node would render anything. */
function hasContent(node: ReactNode) {
  return node !== undefined && node !== null && node !== false && node !== '';
}

interface IRequirementMarkProps {
  optionalLabel: string;
  required?: boolean;
  optional?: boolean;
}

/** The asterisk or "(optional)" after a label. The control itself carries `required`. */
function RequirementMark({ required, optional, optionalLabel }: IRequirementMarkProps) {
  if (required) {
    return (
      <div aria-hidden className='text-error-text inline'>
        {' *'}
      </div>
    );
  }
  if (!optional) return null;
  return (
    <div className='inline font-normal text-neutral-500 dark:text-neutral-600'>
      {` ${optionalLabel}`}
    </div>
  );
}

/**
 * A labelled form control with helper or validation text (UX4G 3.4 Form Field).
 *
 * Wrap one control. The field gives it an `id` (or uses the one it has), points the label at
 * it, and adds the helper text to its `aria-describedby`.
 */
function FormField({
  className,
  label,
  children,
  helpText,
  status = 'default',
  size = 'm',
  required,
  optional,
  optionalLabel = '(optional)',
  disabled,
  ...props
}: IFormFieldProps) {
  const generatedId = useId();
  const own: TControlElementProps = typeof children === 'function' ? {} : children.props;

  const id = own.id ?? `${generatedId}-control`;
  const helpId = `${generatedId}-help`;
  const showHelp = hasContent(helpText);
  const isDisabled = own.disabled ?? disabled;

  const control: IFormFieldControlProps = {
    id,
    'aria-describedby':
      [own['aria-describedby'], showHelp && helpId].filter(Boolean).join(' ') || undefined,
    'aria-invalid': own['aria-invalid'] ?? (status === 'error' ? true : undefined),
    required: own.required ?? required,
    disabled: isDisabled,
  };

  const renderControl = () => {
    if (typeof children === 'function') return children(control);
    // A plain `<input>` has no `status`, and its `size` means something else.
    if (typeof children.type === 'string') return cloneElement(children, control);
    return cloneElement(children, {
      ...control,
      size: own.size ?? size,
      status: own.status ?? status,
    });
  };

  return (
    <div
      data-slot='form-field'
      data-disabled={isDisabled ? 'true' : undefined}
      className={cn('group flex w-full flex-col', className)}
      {...props}
    >
      <Label htmlFor={id} className='mb-1 block w-fit'>
        {label}
        <RequirementMark required={required} optional={optional} optionalLabel={optionalLabel} />
      </Label>
      {renderControl()}
      {showHelp && (
        <InputMessage id={helpId} status={status} size={size}>
          {helpText}
        </InputMessage>
      )}
    </div>
  );
}

interface IFormFieldGroupProps extends ComponentProps<'fieldset'> {
  /** Names the group, as the `legend` of the `fieldset`. */
  legend: ReactNode;
  /** Guidance or the validation message for the whole group. */
  helpText?: ReactNode;
  status?: TInputStatus;
  /**
   * `stack` (default) puts the fields under each other, 16px apart. `row` puts them side by
   * side in equal widths, 12px apart, wrapping when they do not fit.
   */
  layout?: 'stack' | 'row';
  /** Marks the legend with an asterisk. Set `required` on the controls themselves too. */
  required?: boolean;
  optional?: boolean;
  optionalLabel?: string;
}

const GROUP_LAYOUTS = {
  stack: 'flex flex-col gap-4',
  row: 'flex flex-wrap gap-3 [&>*]:min-w-16 [&>*]:flex-1',
} as const;

/**
 * Related fields that answer one question, such as day, month and year, or a set of radio
 * buttons. A `fieldset`, so `disabled` reaches every native control inside.
 */
function FormFieldGroup({
  className,
  legend,
  helpText,
  status = 'default',
  layout = 'stack',
  required,
  optional,
  optionalLabel = '(optional)',
  children,
  'aria-describedby': ariaDescribedby,
  ...props
}: IFormFieldGroupProps) {
  const helpId = `${useId()}-help`;
  const showHelp = hasContent(helpText);

  return (
    <fieldset
      data-slot='form-field-group'
      aria-describedby={
        [ariaDescribedby, showHelp && helpId].filter(Boolean).join(' ') || undefined
      }
      className={cn('m-0 w-full min-w-0 border-0 p-0', className)}
      {...props}
    >
      <legend className='text-neutral mb-2 p-0 text-sm leading-5 font-medium'>
        {legend}
        <RequirementMark required={required} optional={optional} optionalLabel={optionalLabel} />
      </legend>
      <div className={GROUP_LAYOUTS[layout]}>{children}</div>
      {showHelp && (
        <InputMessage id={helpId} status={status}>
          {helpText}
        </InputMessage>
      )}
    </fieldset>
  );
}

export type { IFormFieldControlProps, IFormFieldGroupProps, IFormFieldProps };

export { FormField, FormFieldGroup };
