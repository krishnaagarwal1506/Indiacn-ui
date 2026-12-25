'use client';

import { ComponentProps, ReactNode, useState } from 'react';

import { PortalShell } from '@/components/blocks/portal-shell/portal-shell';
import { DiscardDraftDialog } from '@/components/blocks/save-resume/discard-draft-dialog';
import { Button } from '@/components/ui/button';
import { DraftBanner, DraftStatus } from '@/components/ui/draft-status';
import { Tag } from '@/components/ui/tag';

import type { TActionResult } from '@/components/blocks/journey-progress/types';

interface IDraftSummary {
  /** What the draft is for, such as "Income certificate application". */
  title: string;
  /** How far it got, such as "Step 3 of 4: Documents". */
  step: string;
  /** When it was saved, already formatted. */
  lastSaved: string;
}

interface IDraftLandingProps extends ComponentProps<'div'> {
  draft: IDraftSummary;
  /** Where the draft continues. */
  resumeHref: string;
  /** Deletes the draft. Return a message if it failed. The banner goes when it worked. */
  onDiscard: () => TActionResult | Promise<TActionResult>;
  /** The rest of the page, with its `PageTitle`. */
  children: ReactNode;
  header?: ReactNode;
  footer?: ReactNode;
  /** Open the discard dialog at once. */
  defaultDiscardOpen?: boolean;
}

/** A portal page with a banner that offers to resume or discard a draft. */
function DraftLanding({
  draft,
  resumeHref,
  onDiscard,
  children,
  defaultDiscardOpen,
  ...props
}: IDraftLandingProps) {
  const [discarded, setDiscarded] = useState(false);

  const handleDiscard = async () => {
    const message = await onDiscard();
    if (!message) setDiscarded(true);
    return message;
  };

  return (
    <PortalShell {...props}>
      <div className='flex flex-col gap-6'>
        <div role='status' className='empty:sr-only'>
          {discarded && <DraftStatus status='success'>Draft discarded.</DraftStatus>}
        </div>
        {!discarded && (
          <DraftBanner
            aria-label='Saved draft'
            title={draft.title}
            tag={<Tag color='warning'>{draft.step}</Tag>}
            description={`Last saved: ${draft.lastSaved}`}
            actions={
              <>
                <DiscardDraftDialog defaultOpen={defaultDiscardOpen} onDiscard={handleDiscard}>
                  <Button
                    type='button'
                    variant='text'
                    color='danger'
                    aria-label={`Discard ${draft.title}`}
                    className='mobile:min-h-11'
                  >
                    Discard
                  </Button>
                </DiscardDraftDialog>
                <Button asChild className='mobile:min-h-11'>
                  <a href={resumeHref} aria-label={`Resume ${draft.title}`}>
                    Resume
                  </a>
                </Button>
              </>
            }
          />
        )}
        {children}
      </div>
    </PortalShell>
  );
}

export type { IDraftLandingProps, IDraftSummary };
export { DraftLanding };
