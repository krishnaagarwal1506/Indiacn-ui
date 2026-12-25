'use client';

import {
  ChangeEvent,
  FormEvent,
  ReactNode,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';

import {
  FlowActions,
  FlowHeader,
  FlowShell,
  type IFlowShellProps,
} from '@/components/blocks/portal-shell/flow-shell';
import { Alert, AlertContent, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Checkbox, CheckboxContent, CheckboxField, CheckboxLabel } from '@/components/ui/checkbox';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { Body2 } from '@/components/ui/typography';

/*
 * UX4G 3.4 Declaration Before Submission: the citizen reads the declaration to the end,
 * agrees, and types their full name to sign it. Reading to the end works by scrolling, by
 * keyboard and by the button. This is a prompt to read, not proof: check the answers and
 * record the time on the server.
 */

const GENERIC_ERROR = 'We could not submit your application. Try again.';

const INLINE_ALERT = 'dark:data-[status=warning]:bg-warning-50 rounded-md px-4';

/** Slack for zoom levels where the scroll position is not a whole pixel. */
const END_TOLERANCE = 8;

/** Share of the box that the button moves by, so the last lines stay in view. */
const PAGE_SHARE = 0.8;

/** Resolve with nothing when it worked, or with the message to show. */
type TActionResult = string | undefined | void;

/** Whether the last line of the box is in view. */
const isAtEnd = (box: HTMLElement) =>
  box.scrollTop + box.clientHeight >= box.scrollHeight - END_TOLERANCE;

/** Whether the citizen asked for less motion. */
const prefersReducedMotion = () =>
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

interface IDeclarationProps
  extends Pick<IFlowShellProps, 'layout' | 'size' | 'aside' | 'header' | 'footer'> {
  /** The numbered statements. Have your legal team supply and check them. */
  clauses: ReactNode[];
  /** Gets the typed name. Resolve with a message to show an error. */
  onSubmit: (signature: { name: string }) => TActionResult | Promise<TActionResult>;
  title?: string;
  description?: ReactNode;
  /** Opening line above the statements. */
  intro?: ReactNode;
  /** Warning above the button, such as the penalty for a false declaration. */
  warning?: ReactNode;
  /** Text under the name field. */
  nameHelpText?: string;
  submitLabel?: string;
  /** `agree` starts as if the text was read, for a citizen who comes back to this page. */
  initialStep?: 'read' | 'agree';
}

/** Self-declaration before an application is submitted. The box is never ticked for the citizen. */
function Declaration({
  clauses,
  onSubmit,
  title = 'Declaration',
  description = 'Please read the declaration below in full. You must read to the end before you can agree and submit.',
  intro = 'I, the applicant, do hereby solemnly declare and affirm that:',
  warning,
  nameHelpText = 'Your typed name is your signature.',
  submitLabel = 'Submit application',
  initialStep = 'read',
  ...shell
}: IDeclarationProps) {
  const id = useId();
  const boxRef = useRef<HTMLDivElement>(null);
  const checkboxRef = useRef<HTMLButtonElement>(null);
  const moreRef = useRef<HTMLButtonElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const busy = useRef(false);
  const focusCheckbox = useRef(false);
  const readText = useRef<string | null>(undefined);

  const [read, setRead] = useState(initialStep === 'agree');
  const [agreed, setAgreed] = useState(false);
  const [name, setName] = useState('');
  const [nameError, setNameError] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  const isEmpty = clauses.length === 0;
  const checkEnd = useCallback(() => {
    const box = boxRef.current;
    // Without clauses the text is still loading, so there is nothing to have read.
    if (!box || isEmpty || !isAtEnd(box)) return;
    // The button is about to go. Send its focus on instead of losing it.
    if (document.activeElement === moreRef.current) focusCheckbox.current = true;
    setRead(true);
  }, [isEmpty]);

  // A short declaration, or a tall box, has nothing to scroll.
  useEffect(() => {
    const box = boxRef.current;
    if (!box || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(checkEnd);
    observer.observe(box);
    return () => observer.disconnect();
  }, [checkEnd]);

  // Another text has to be read again.
  useEffect(() => {
    const box = boxRef.current;
    if (!box || isEmpty) return;
    const text = box.textContent;
    const changed = readText.current !== undefined && readText.current !== text;
    readText.current = text;
    if (!changed) return;
    box.scrollTop = 0;
    setRead(false);
    setAgreed(false);
    if (typeof ResizeObserver !== 'undefined') checkEnd();
  }, [clauses, isEmpty, checkEnd]);

  useEffect(() => {
    if (!read || !focusCheckbox.current) return;
    focusCheckbox.current = false;
    checkboxRef.current?.focus();
  }, [read]);

  const handleMore = () => {
    const box = boxRef.current;
    box?.scrollBy({
      top: box.clientHeight * PAGE_SHARE,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  };

  const handleAgree = (checked: boolean | 'indeterminate') => {
    setAgreed(checked === true);
    setNameError('');
  };

  const handleName = (event: ChangeEvent<HTMLInputElement>) => {
    setName(event.target.value);
    setNameError('');
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy.current || !agreed) return;
    const signature = name.trim();
    if (!signature) {
      setNameError('Enter your full name.');
      nameRef.current?.focus();
      return;
    }
    busy.current = true;
    setPending(true);
    setError('');
    try {
      const message = await onSubmit({ name: signature });
      if (message) setError(message);
    } catch {
      setError(GENERIC_ERROR);
    } finally {
      busy.current = false;
      setPending(false);
    }
  };

  const nextStep = agreed
    ? 'Type your full name to sign, then submit.'
    : read
      ? 'You have reached the end. Tick the box to agree.'
      : 'Read to the end of the declaration to turn on the box below.';

  return (
    <FlowShell {...shell}>
      <FlowHeader title={title} description={description} />
      <form noValidate className='flex flex-col gap-5' onSubmit={handleSubmit}>
        <div className='relative'>
          <div
            ref={boxRef}
            role='region'
            aria-label={`${title} text`}
            // A scroll box must take focus, or a keyboard cannot scroll it.
            tabIndex={0}
            onScroll={checkEnd}
            className='text-neutral focus-visible:shadow-focus-ring max-h-60 overflow-y-auto rounded-md border border-neutral-300 p-5 pb-14 text-sm leading-6 focus-visible:outline-hidden'
          >
            {intro && <Body2 className='mb-3.5 leading-6'>{intro}</Body2>}
            <ol className='m-0 flex list-outside list-decimal flex-col gap-3.5 ps-5'>
              {clauses.map((clause, index) => (
                <li key={index} className='m-0 ps-1'>
                  {clause}
                </li>
              ))}
            </ol>
          </div>
          {!read && (
            <Button
              ref={moreRef}
              pill
              size='s'
              variant='outline'
              className='shadow-l2 mobile:min-h-11 absolute bottom-3 left-1/2 -translate-x-1/2'
              onClick={handleMore}
              type='button'
            >
              Scroll to read more
            </Button>
          )}
        </div>
        <div className='flex flex-col gap-2'>
          <div id={`${id}-next`} role='status' className='text-sm leading-5 text-neutral-700'>
            {nextStep}
          </div>
          <CheckboxField required disabled={!read || pending} className='mobile:min-h-11'>
            <Checkbox
              ref={checkboxRef}
              checked={agreed}
              onCheckedChange={handleAgree}
              aria-describedby={`${id}-next`}
            />
            <CheckboxContent>
              <CheckboxLabel required>
                I have read and agree to the above declaration.
              </CheckboxLabel>
            </CheckboxContent>
          </CheckboxField>
        </div>
        {agreed && (
          <FormField
            required
            size='l'
            label='Enter your full name to attest this declaration'
            helpText={nameError || nameHelpText}
            status={nameError ? 'error' : 'default'}
          >
            <Input
              ref={nameRef}
              autoComplete='name'
              value={name}
              readOnly={pending}
              onChange={handleName}
            />
          </FormField>
        )}
        {warning && (
          <Alert type='system' status='warning' className={INLINE_ALERT}>
            <AlertContent>
              <AlertDescription>{warning}</AlertDescription>
            </AlertContent>
          </Alert>
        )}
        {error && (
          <Alert live type='system' status='error' className={INLINE_ALERT}>
            <AlertContent>
              <AlertDescription>{error}</AlertDescription>
            </AlertContent>
          </Alert>
        )}
        <FlowActions>
          <Button
            type='submit'
            size='l'
            disabled={!agreed}
            loading={pending}
            aria-describedby={`${id}-next`}
          >
            {submitLabel}
          </Button>
        </FlowActions>
      </form>
    </FlowShell>
  );
}

export type { IDeclarationProps };
export { Declaration };
