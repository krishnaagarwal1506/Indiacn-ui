'use client';

import { ArrowRight, Check, Download, FileText } from 'lucide-react';
import { useCallback } from 'react';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Link } from '@/components/ui/link';
import {
  ResultListActions,
  ResultListDepartment,
  ResultListDetail,
  ResultListDetails,
  ResultListHeader,
  ResultListIcon,
  ResultListId,
  ResultListInfo,
  ResultListItem,
  ResultListMeta,
  ResultListMetaItem,
  ResultListRow,
  ResultListTitle,
  ResultListToggle,
} from '@/components/ui/result-list';
import { SlaBadge } from '@/components/ui/sla-progress';
import { Tag } from '@/components/ui/tag';

import type { ICitizenApplication } from '@/components/blocks/my-applications/types';

interface IApplicationRowProps {
  application: ICitizenApplication;
  selecting: boolean;
  selected: boolean;
  onSelectedChange: (id: string, selected: boolean) => void;
}

/** One application, with its status, action and details. */
function ApplicationRow({
  application,
  selecting,
  selected,
  onSelectedChange,
}: IApplicationRowProps) {
  const { id, service, department, icon, sla, lastUpdated, issued, details, action } = application;
  const handleCheckedChange = useCallback(
    (next: boolean | 'indeterminate') => onSelectedChange(id, next === true),
    [id, onSelectedChange],
  );
  const hasDetails = Boolean(details?.length || action);

  return (
    <ResultListItem defaultOpen={application.defaultOpen}>
      <ResultListHeader>
        {selecting && (
          <Checkbox
            checked={selected}
            onCheckedChange={handleCheckedChange}
            aria-label={`Select ${service}, ${id}`}
            className='mobile:after:absolute mobile:after:-inset-2.5'
          />
        )}
        <ResultListIcon color={issued ? 'warning' : 'primary'}>
          {icon ?? <FileText />}
        </ResultListIcon>
        <ResultListInfo>
          <ResultListRow>
            <ResultListId>{id}</ResultListId>
            <ResultListDepartment>{department}</ResultListDepartment>
          </ResultListRow>
          <ResultListRow>
            <ResultListTitle>{service}</ResultListTitle>
            {issued && (
              <Tag variant='filled' color='success' size='s'>
                <Check aria-hidden />
                Issued
              </Tag>
            )}
            {application.status === 'rejected' && (
              <Tag color='error' size='s'>
                Rejected
              </Tag>
            )}
          </ResultListRow>
        </ResultListInfo>
        <ResultListMeta>
          {sla && <SlaBadge {...sla} />}
          {issued && <ResultListMetaItem>Issued: {issued.on}</ResultListMetaItem>}
          {issued?.validTill && (
            <ResultListMetaItem>Valid till: {issued.validTill}</ResultListMetaItem>
          )}
          {!issued && lastUpdated && (
            <ResultListMetaItem>Last updated: {lastUpdated}</ResultListMetaItem>
          )}
        </ResultListMeta>
        <ResultListActions>
          {application.trackHref && (
            <Button asChild size='s' variant='outline' color='neutral' className='mobile:min-h-11'>
              <a href={application.trackHref} aria-label={`Track ${service}, ${id}`}>
                Track
              </a>
            </Button>
          )}
          {application.downloadHref && (
            <Button
              asChild
              size='s'
              variant='outline'
              color='neutral'
              prefixIcon={<Download aria-hidden />}
              className='mobile:min-h-11'
            >
              <a href={application.downloadHref} aria-label={`Download ${service}, ${id}`}>
                Download
              </a>
            </Button>
          )}
          {hasDetails && <ResultListToggle className='mobile:size-11' />}
        </ResultListActions>
      </ResultListHeader>
      {hasDetails && (
        <ResultListDetails>
          {details?.map(({ label, value }) => (
            <ResultListDetail key={label} label={label}>
              {value}
            </ResultListDetail>
          ))}
          {action && (
            <ResultListDetail label={action.label}>
              <Link
                href={action.href}
                size='s'
                suffixIcon={<ArrowRight aria-hidden />}
                className='mobile:min-h-11'
              >
                {action.actionLabel}
              </Link>
            </ResultListDetail>
          )}
        </ResultListDetails>
      )}
    </ResultListItem>
  );
}

export { ApplicationRow };
