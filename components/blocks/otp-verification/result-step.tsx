import { ArrowRight } from 'lucide-react';
import { ReactNode } from 'react';

import { FlowHeader, type TFlowTone } from '@/components/blocks/portal-shell/flow-shell';
import { Button } from '@/components/ui/button';

interface IResultStepProps {
  title: string;
  description?: ReactNode;
  tone?: TFlowTone;
  /** Where to go next. A redirect alone leaves people stuck when it fails. */
  continueHref?: string;
  continueLabel?: string;
  focusOnMount?: boolean;
  children?: ReactNode;
}

/** End of a flow: a badge, what happened and the way on. */
function ResultStep({
  title,
  description,
  tone = 'success',
  continueHref,
  continueLabel = 'Continue',
  focusOnMount,
  children,
}: IResultStepProps) {
  return (
    <>
      <FlowHeader tone={tone} title={title} description={description} focusOnMount={focusOnMount} />
      {children}
      {continueHref !== undefined && (
        <Button asChild size='l' className='w-full' suffixIcon={<ArrowRight aria-hidden />}>
          <a href={continueHref}>{continueLabel}</a>
        </Button>
      )}
    </>
  );
}

export { ResultStep };
