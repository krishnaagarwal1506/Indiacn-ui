'use client';

import { MapPin } from 'lucide-react';
import { ChangeEvent, FormEvent, useCallback, useState } from 'react';

import { ActionError, BackButton } from '@/components/blocks/help-centre/help-parts';
import { FlowHeader } from '@/components/blocks/portal-shell/flow-shell';
import { SectionTitle } from '@/components/blocks/portal-shell/titles';
import { useAction } from '@/components/blocks/portal-shell/use-action';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  EmptyState,
  EmptyStateDescription,
  EmptyStateMedia,
  EmptyStateTitle,
} from '@/components/ui/empty-state';
import { Link } from '@/components/ui/link';
import { matchesSearch, Search } from '@/components/ui/search';
import { Body2, Label2 } from '@/components/ui/typography';

import type {
  IHelpActionResult,
  IScreenProps,
  IServiceCentre,
  TAnswer,
} from '@/components/blocks/help-centre/types';

interface ICentreLocatorProps extends IScreenProps {
  centres: IServiceCentre[];
  onBack: () => void;
  onSearch?: (query: string) => TAnswer<IHelpActionResult>;
}

/** Service centres as a list that can be searched, so no map is needed. */
function CentreLocator({ centres, onBack, onSearch, focusOnMount }: ICentreLocatorProps) {
  const [query, setQuery] = useState('');
  const { pending, error, run } = useAction();
  const needle = query.trim();
  const shown = onSearch
    ? centres
    : centres.filter(({ name, address }) =>
        matchesSearch(`${name} ${address}`, needle, 'contains'),
      );
  const count = `${shown.length} ${shown.length === 1 ? 'centre' : 'centres'} found`;

  const handleQuery = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => setQuery(event.target.value),
    [],
  );
  const search = (text: string) => {
    if (onSearch) void run(() => onSearch(text));
  };
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    search(needle);
  };
  const handleClear = () => {
    setQuery('');
    search('');
  };

  return (
    <>
      <BackButton onClick={onBack} />
      <FlowHeader
        focusOnMount={focusOnMount}
        title='Find your nearest service centre'
        description='Find a Common Service Centre (CSC) near you for help in person.'
      />
      <form role='search' onSubmit={handleSubmit} className='flex flex-col gap-1'>
        <div className='flex items-end gap-2'>
          <Search
            size='l'
            label='PIN code or city'
            value={query}
            onChange={handleQuery}
            onClear={handleClear}
          />
          {onSearch && (
            <Button type='submit' size='l' loading={pending}>
              Search
            </Button>
          )}
        </div>
        <ActionError>{error}</ActionError>
      </form>
      <Body2 role='status' className='text-neutral-700'>
        {pending ? 'Searching' : count}
      </Body2>
      {shown.length > 0 ? (
        <ul role='list' className='flex flex-col gap-3'>
          {shown.map(({ id, name, address, note, directionsHref }) => (
            <li key={id}>
              <Card className='gap-3 p-4'>
                <div className='flex flex-col gap-1'>
                  <SectionTitle className='text-base'>{name}</SectionTitle>
                  <Body2 className='text-neutral-700'>{address}</Body2>
                  {note && <Body2 className='text-neutral-700'>{note}</Body2>}
                </div>
                {directionsHref && (
                  <Link
                    external
                    href={directionsHref}
                    size='s'
                    prefixIcon={<MapPin aria-hidden />}
                    className='mobile:min-h-11'
                  >
                    Get directions <Label2 className='sr-only'>to {name}</Label2>
                  </Link>
                )}
              </Card>
            </li>
          ))}
        </ul>
      ) : (
        !pending && (
          <EmptyState className='py-6'>
            <EmptyStateMedia />
            <EmptyStateTitle>No centre found</EmptyStateTitle>
            <EmptyStateDescription>Check the PIN code, or try a nearby city.</EmptyStateDescription>
          </EmptyState>
        )
      )}
    </>
  );
}

export { CentreLocator };
