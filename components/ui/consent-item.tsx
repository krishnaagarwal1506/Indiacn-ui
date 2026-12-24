'use client';

import { ChevronDown } from 'lucide-react';
import {
  ComponentProps,
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useId,
  useMemo,
  useState,
} from 'react';

import {
  Checkbox,
  CheckboxContent,
  CheckboxDescription,
  CheckboxField,
  CheckboxLabel,
} from '@/components/ui/checkbox';
import { Collapse, CollapseContent, CollapseTrigger } from '@/components/ui/collapse';
import { Label1, Label2 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 consent list (`ux4g-consent-list`, `ux4g-consent-item`): rows with 16px block
 * padding and a 1px neutral-200 bottom border, no top padding on the first. A row is a 24px
 * icon, 16px, a title over a 13px description, 16px, then a checkbox or a status tag at the
 * end. A row with sub-items has a chevron for its icon and a "Select all" checkbox; the
 * sub-items are 14px text, 14px apart, 14px below the row and indented 40px (20px at 768px
 * and below).
 *
 * Departures from 3.4: the row that expands is a button, not a clickable div; every checkbox
 * has a real label and "Select all" is named after its row; nothing starts ticked (3.4's
 * example ticks three items); required items carry a mark and their own error text; the
 * description is 12px, the size of the checkbox description; rows are at least 44px tall at
 * 768px and below.
 */

const NO_VALUES: string[] = [];

interface IConsentListContext {
  value: string[];
  /** Ticks or unticks these values together. */
  setSelected: (values: string[], selected: boolean) => void;
  disabled: boolean;
}

const CONSENT_LIST_CONTEXT = createContext<IConsentListContext>({
  value: NO_VALUES,
  setSelected: () => undefined,
  disabled: false,
});

interface IConsentListProps extends Omit<ComponentProps<'ul'>, 'defaultValue' | 'onChange'> {
  /** Values of the ticked items and sub-items. Use with `onValueChange`. */
  value?: string[];
  /** Called with the new list when a checkbox changes. */
  onValueChange?: (value: string[]) => void;
  /** Disables every checkbox. */
  disabled?: boolean;
}

/**
 * The items or purposes a citizen is asked about (UX4G 3.4 consent list). Nothing is ticked
 * until the citizen ticks it, so there is no `defaultValue`. Name it with `aria-label`.
 */
function ConsentList({
  className,
  value,
  onValueChange,
  disabled = false,
  ...props
}: IConsentListProps) {
  const [internal, setInternal] = useState(NO_VALUES);
  const current = value ?? internal;

  const setSelected = useCallback(
    (values: string[], selected: boolean) => {
      const rest = current.filter(entry => !values.includes(entry));
      const next = selected ? [...rest, ...values] : rest;
      if (value === undefined) setInternal(next);
      onValueChange?.(next);
    },
    [current, value, onValueChange],
  );
  const context = useMemo(
    () => ({ value: current, setSelected, disabled }),
    [current, setSelected, disabled],
  );

  return (
    <CONSENT_LIST_CONTEXT.Provider value={context}>
      {/* `role` restores list semantics that Safari drops with `list-style: none`. */}
      <ul
        role='list'
        data-slot='consent-list'
        className={cn('m-0 flex w-full list-none flex-col p-0', className)}
        {...props}
      />
    </CONSENT_LIST_CONTEXT.Provider>
  );
}

interface IConsentCheckProps {
  value: string;
  label: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  required?: boolean;
  error?: ReactNode;
  className?: string;
}

/** One labelled checkbox row: the text first, the box at the end. */
function ConsentCheck({
  value,
  label,
  description,
  icon,
  required = false,
  error,
  className,
}: IConsentCheckProps) {
  const list = useContext(CONSENT_LIST_CONTEXT);
  const handleChange = useCallback(
    (checked: boolean | 'indeterminate') => list.setSelected([value], checked === true),
    [list, value],
  );

  return (
    <CheckboxField
      reverse
      disabled={list.disabled || undefined}
      error={Boolean(error)}
      required={required}
      className={cn('mobile:min-h-11 mobile:gap-4 items-center gap-4', className)}
    >
      <Checkbox
        value={value}
        checked={list.value.includes(value)}
        onCheckedChange={handleChange}
        data-consent-value={value}
      />
      <CheckboxContent className='min-w-0 gap-0.5'>
        <CheckboxLabel required={required} className='min-w-0 [overflow-wrap:anywhere]'>
          {label}
        </CheckboxLabel>
        {description && (
          <CheckboxDescription className='[&>svg]:hidden'>{description}</CheckboxDescription>
        )}
        {error && <CheckboxDescription status='error'>{error}</CheckboxDescription>}
      </CheckboxContent>
      {icon && <ConsentIcon>{icon}</ConsentIcon>}
    </CheckboxField>
  );
}

/** The 24px icon box at the start of a row. */
function ConsentIcon({ children }: { children: ReactNode }) {
  return (
    <div aria-hidden className='text-neutral shrink-0 [&>svg]:size-6'>
      {children}
    </div>
  );
}

interface IConsentSubItem {
  value: string;
  label: ReactNode;
  required?: boolean;
  /** Error text. Also opens the list, so the message is seen. */
  error?: ReactNode;
  /** Shown in place of the checkbox, such as a status `Tag`. */
  end?: ReactNode;
}

interface IConsentItemProps extends Omit<ComponentProps<'li'>, 'title' | 'value'> {
  /** Name of the data item or purpose. */
  title: ReactNode;
  /** Value of the item's own checkbox. Not needed with `subItems` or `end`. */
  value?: string;
  /** What the item covers, or why it is needed. */
  description?: ReactNode;
  /** 24px icon. A row with sub-items shows a chevron instead. */
  icon?: ReactNode;
  /** Marks the item and its checkbox as required. */
  required?: boolean;
  /** Error text under the item. */
  error?: ReactNode;
  /** Shown in place of the checkbox, such as a status `Tag` or an edit link. */
  end?: ReactNode;
  /** Parts that can be agreed to one by one, under a "Select all" checkbox. */
  subItems?: IConsentSubItem[];
  /** Whether the sub-items start open. */
  defaultOpen?: boolean;
  selectAllLabel?: string;
}

const NO_SUB_ITEMS: IConsentSubItem[] = [];

/** The expandable row of an item with sub-items. */
function ConsentItemGroup({
  title,
  description,
  required,
  error,
  end,
  subItems = NO_SUB_ITEMS,
  defaultOpen = true,
  selectAllLabel = 'Select all',
}: IConsentItemProps) {
  const list = useContext(CONSENT_LIST_CONTEXT);
  const id = useId();
  const [open, setOpen] = useState(defaultOpen);
  const values = subItems.filter(item => !item.end).map(item => item.value);
  const count = values.filter(value => list.value.includes(value)).length;
  const hasError = Boolean(error) || subItems.some(item => item.error);
  const titleId = `${id}-title`;
  const labelId = `${id}-all`;

  const handleSelectAll = (checked: boolean | 'indeterminate') =>
    list.setSelected(values, checked === true);

  return (
    <Collapse open={open || hasError} onOpenChange={setOpen}>
      <div className='flex items-center gap-4'>
        <CollapseTrigger className='group/consent focus-visible:shadow-focus-ring mobile:min-h-11 flex min-w-0 flex-1 cursor-pointer items-center gap-4 rounded-xs text-start focus-visible:outline-hidden'>
          <ChevronDown
            aria-hidden
            className='text-neutral size-6 shrink-0 -rotate-90 transition-transform duration-200 group-data-[state=open]/consent:rotate-0 motion-reduce:transition-none'
          />
          <Label1
            id={titleId}
            className='text-neutral min-w-0 leading-5 tracking-normal [overflow-wrap:anywhere]'
          >
            {title}
            {required && <RequiredMark />}
          </Label1>
        </CollapseTrigger>
        {end ? (
          <ConsentEnd>{end}</ConsentEnd>
        ) : (
          values.length > 0 && (
            <CheckboxField
              reverse
              disabled={list.disabled || undefined}
              className='mobile:min-h-11 w-auto shrink-0 items-center'
            >
              <Checkbox
                aria-labelledby={`${labelId} ${titleId}`}
                checked={count === values.length ? true : count > 0 ? 'indeterminate' : false}
                onCheckedChange={handleSelectAll}
              />
              <CheckboxLabel id={labelId} className='font-normal text-neutral-700'>
                {selectAllLabel}
              </CheckboxLabel>
            </CheckboxField>
          )
        )}
      </div>
      {description && (
        <Label2 className='mobile:ps-5 block ps-10 font-normal tracking-normal text-neutral-700'>
          {description}
        </Label2>
      )}
      <CollapseContent className='motion-reduce:data-[state]:animate-none'>
        {/* The inline padding keeps focus rings clear of the clipped edge. */}
        <ul
          role='list'
          aria-labelledby={titleId}
          className='mobile:gap-1 mobile:ps-5 m-0 flex list-none flex-col gap-3.5 ps-10 pe-1 pt-3.5 pb-1'
        >
          {subItems.map(item => (
            <li key={item.value} className='m-0'>
              {item.end ? (
                <div className='mobile:min-h-11 flex items-center justify-between gap-4'>
                  <Label2 className='text-neutral min-w-0 text-sm leading-[18px] tracking-normal [overflow-wrap:anywhere]'>
                    {item.label}
                  </Label2>
                  <ConsentEnd>{item.end}</ConsentEnd>
                </div>
              ) : (
                <ConsentCheck
                  value={item.value}
                  label={item.label}
                  required={item.required}
                  error={item.error}
                />
              )}
            </li>
          ))}
        </ul>
      </CollapseContent>
      {error && (
        <Label2 className='text-error-text mobile:ps-5 block ps-10 tracking-normal'>{error}</Label2>
      )}
    </Collapse>
  );
}

/** The visible asterisk, with a word for screen readers. */
function RequiredMark() {
  return (
    <>
      <Label1 aria-hidden className='text-error-text'>
        {' *'}
      </Label1>
      <Label1 className='sr-only'>{' (required)'}</Label1>
    </>
  );
}

/** What a row shows instead of its checkbox. */
function ConsentEnd({ children }: { children: ReactNode }) {
  return (
    <div className='flex shrink-0 flex-wrap items-center justify-end gap-2 text-end'>
      {children}
    </div>
  );
}

/**
 * One data item or purpose. It ends in a checkbox (`value`), in a "Select all" checkbox over
 * its `subItems`, or in `end`, such as a status. Children go under the row, for the purpose,
 * the receiver or how long the data is kept.
 */
function ConsentItem({ className, children, ...props }: IConsentItemProps) {
  const {
    title,
    value,
    description,
    icon,
    required,
    error,
    end,
    subItems,
    defaultOpen: _defaultOpen,
    selectAllLabel: _selectAllLabel,
    ...rest
  } = props;

  const renderRow = () => {
    if (subItems?.length) return <ConsentItemGroup {...props} />;
    if (value !== undefined && !end) {
      return (
        <ConsentCheck
          value={value}
          label={title}
          description={description}
          icon={icon}
          required={required}
          error={error}
          className='[&_label]:text-base [&_label]:leading-5'
        />
      );
    }
    return (
      <div className='mobile:min-h-11 flex items-center gap-4'>
        {icon && <ConsentIcon>{icon}</ConsentIcon>}
        <div className='flex min-w-0 flex-1 flex-col gap-0.5 [overflow-wrap:anywhere]'>
          <Label1 className='text-neutral leading-5 tracking-normal'>
            {title}
            {required && <RequiredMark />}
          </Label1>
          {description && (
            <Label2 className='font-normal tracking-normal text-neutral-700'>{description}</Label2>
          )}
        </div>
        {end && <ConsentEnd>{end}</ConsentEnd>}
      </div>
    );
  };

  return (
    <li
      data-slot='consent-item'
      className={cn('m-0 border-b border-neutral-200 py-4 first:pt-0', className)}
      {...rest}
    >
      {renderRow()}
      {children && <div className={cn('pt-3', icon && 'ps-10')}>{children}</div>}
    </li>
  );
}

export type { IConsentItemProps, IConsentListProps, IConsentSubItem };

export { ConsentItem, ConsentList };
