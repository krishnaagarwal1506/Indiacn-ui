'use client';

import { ArrowLeft } from 'lucide-react';
import { ReactNode } from 'react';

import {
  FlowHeader,
  FlowShell,
  type IFlowShellProps,
} from '@/components/blocks/portal-shell/flow-shell';
import { Button } from '@/components/ui/button';
import { Label2 } from '@/components/ui/typography';

/** Props every frame takes: the page around it and the way back. */
interface IInlineFrameProps
  extends Pick<IFlowShellProps, 'layout' | 'aside' | 'header' | 'footer'> {
  /** Shows a Back button. */
  onBack?: () => void;
  /** Move focus to the heading. Set it when this screen replaces another one. */
  focusOnMount?: boolean;
}

interface IInlineFrameInnerProps extends IInlineFrameProps {
  title: string;
  description: string;
  children: ReactNode;
}

/** Page, Back button and heading of a frame. */
function InlineFrame({
  title,
  description,
  children,
  onBack,
  focusOnMount,
  ...shell
}: IInlineFrameInnerProps) {
  return (
    <FlowShell {...shell}>
      {onBack && (
        <Button
          variant='text'
          prefixIcon={<ArrowLeft aria-hidden />}
          onClick={onBack}
          className='mobile:min-h-11 -ml-4 self-start'
        >
          Back
        </Button>
      )}
      <FlowHeader focusOnMount={focusOnMount} title={title} description={description} />
      {children}
    </FlowShell>
  );
}

/** Message under a field. It stays on the page, so a new text is read out. */
function FieldFeedback({ children }: { children: ReactNode }) {
  return (
    <Label2
      role='status'
      className='text-[length:inherit] leading-[inherit] font-normal tracking-normal'
    >
      {children}
    </Label2>
  );
}

export type { IInlineFrameProps };
export { FieldFeedback, InlineFrame };
