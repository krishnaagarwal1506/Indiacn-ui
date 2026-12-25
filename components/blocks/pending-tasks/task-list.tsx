import { ArrowRight, Check, CircleAlert, ClipboardList, Clock } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Link } from '@/components/ui/link';
import {
  ResultList,
  ResultListActions,
  ResultListDetail,
  ResultListDetails,
  ResultListHeader,
  ResultListIcon,
  ResultListId,
  ResultListInfo,
  ResultListItem,
  ResultListMeta,
  ResultListTitle,
  ResultListToggle,
} from '@/components/ui/result-list';
import { Tag } from '@/components/ui/tag';

import type { IPendingTask } from '@/components/blocks/pending-tasks/types';

const URGENCY = {
  overdue: { color: 'error', Icon: CircleAlert },
  soon: { color: 'warning', Icon: Clock },
  later: { color: 'info', Icon: Clock },
  done: { color: 'success', Icon: Check },
} as const;

interface ITaskListProps {
  tasks: IPendingTask[];
  label: string;
}

/** Rows of tasks, each with its action and details. */
function TaskList({ tasks, label }: ITaskListProps) {
  return (
    <ResultList
      aria-label={label}
      className='overflow-hidden rounded-md border border-neutral-200 [&>li:last-child]:border-b-0'
    >
      {tasks.map(task => {
        const { id, title, description, due, action, icon, details, supportHref } = task;
        const { color, Icon } = URGENCY[due.urgency];
        const hasDetails = Boolean(details?.length || supportHref);

        return (
          <ResultListItem key={id} defaultOpen={task.defaultOpen}>
            <ResultListHeader>
              <ResultListIcon>{icon ?? <ClipboardList />}</ResultListIcon>
              <ResultListInfo>
                <ResultListTitle className='font-semibold'>{title}</ResultListTitle>
                <ResultListId>{description}</ResultListId>
              </ResultListInfo>
              <ResultListMeta>
                <Tag color={color}>
                  <Icon aria-hidden />
                  {due.label}
                </Tag>
              </ResultListMeta>
              <ResultListActions>
                {action &&
                  (task.status === 'approved' ? (
                    <Link
                      href={action.href}
                      size='s'
                      aria-label={`${action.label}: ${title}`}
                      className='mobile:min-h-11'
                    >
                      {action.label}
                    </Link>
                  ) : (
                    <Button
                      asChild
                      variant={due.urgency === 'later' ? 'outline' : 'filled'}
                      className='mobile:min-h-11'
                    >
                      <a href={action.href} aria-label={`${action.label}: ${title}`}>
                        {action.label}
                      </a>
                    </Button>
                  ))}
                {hasDetails && <ResultListToggle className='mobile:size-11' />}
              </ResultListActions>
            </ResultListHeader>
            {hasDetails && (
              <ResultListDetails>
                {details?.map(detail => (
                  <ResultListDetail key={detail.label} label={detail.label}>
                    {detail.value}
                  </ResultListDetail>
                ))}
                {supportHref && (
                  <ResultListDetail label='Have issues?'>
                    <Link
                      href={supportHref}
                      size='s'
                      suffixIcon={<ArrowRight aria-hidden />}
                      className='mobile:min-h-11'
                    >
                      Contact support
                    </Link>
                  </ResultListDetail>
                )}
              </ResultListDetails>
            )}
          </ResultListItem>
        );
      })}
    </ResultList>
  );
}

export { TaskList };
