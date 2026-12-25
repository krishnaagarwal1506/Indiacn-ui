import { Clock } from 'lucide-react';

import { ApplyLink } from '@/components/blocks/service-search/service-card';
import { formatFee } from '@/components/blocks/service-search/utils';
import { Link } from '@/components/ui/link';
import {
  ResultListActions,
  ResultListDepartment,
  ResultListHeader,
  ResultListIcon,
  ResultListInfo,
  ResultListItem,
  ResultListMeta,
  ResultListMetaItem,
  ResultListTitle,
} from '@/components/ui/result-list';
import { Tag } from '@/components/ui/tag';

import type { IService } from '@/components/blocks/service-search/types';

/** One service as a row of the results. */
function ServiceRow({ service }: { service: IService }) {
  const { name, department, href, fee, time, icon } = service;
  return (
    <ResultListItem>
      <ResultListHeader>
        {icon && <ResultListIcon>{icon}</ResultListIcon>}
        <ResultListInfo>
          <ResultListTitle>
            <Link href={href} color='neutral' className='text-neutral'>
              {name}
            </Link>
          </ResultListTitle>
          <ResultListDepartment>{department}</ResultListDepartment>
        </ResultListInfo>
        <ResultListMeta layout='inline'>
          <Tag size='s' color={fee === 0 ? 'success' : 'neutral'}>
            {formatFee(fee)}
          </Tag>
          <ResultListMetaItem>
            <Clock aria-hidden />
            {time}
          </ResultListMetaItem>
        </ResultListMeta>
        <ResultListActions>
          <ApplyLink service={service} />
        </ResultListActions>
      </ResultListHeader>
    </ResultListItem>
  );
}

export { ServiceRow };
