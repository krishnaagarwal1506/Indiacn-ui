import {
  Check,
  Clock,
  Download,
  FileText,
  IndianRupee,
  Landmark,
  MessageSquareWarning,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  ResultList,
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
import { Tag } from '@/components/ui/tag';

function DemoDetails() {
  return (
    <ResultListDetails>
      <ResultListDetail label='Submitted date'>1 Apr 2026</ResultListDetail>
      <ResultListDetail label='Assigned officer'>Rahul Sharma</ResultListDetail>
      <ResultListDetail label='Next step'>Verification</ResultListDetail>
      <ResultListDetail fullWidth label='Documents'>
        ID proof, address proof
      </ResultListDetail>
    </ResultListDetails>
  );
}

export function ResultListApplication() {
  return (
    <ResultList aria-label='Applications'>
      <ResultListItem defaultOpen>
        <ResultListHeader>
          <ResultListIcon>
            <FileText />
          </ResultListIcon>
          <ResultListInfo>
            <ResultListRow>
              <ResultListId>INC-2026-MH-04127</ResultListId>
              <ResultListDepartment>Revenue Department</ResultListDepartment>
            </ResultListRow>
            <ResultListTitle>Income certificate</ResultListTitle>
          </ResultListInfo>
          <ResultListMeta>
            <Tag color='warning'>8 days left</Tag>
            <ResultListMetaItem>Last updated: 10 Apr 2026</ResultListMetaItem>
          </ResultListMeta>
          <ResultListActions>
            <Button size='s' variant='outline' color='neutral'>
              Track
            </Button>
            <ResultListToggle />
          </ResultListActions>
        </ResultListHeader>
        <DemoDetails />
      </ResultListItem>
      <ResultListItem>
        <ResultListHeader>
          <ResultListIcon>
            <FileText />
          </ResultListIcon>
          <ResultListInfo>
            <ResultListRow>
              <ResultListId>DOM-2026-MH-00981</ResultListId>
              <ResultListDepartment>Revenue Department</ResultListDepartment>
            </ResultListRow>
            <ResultListTitle>Domicile certificate</ResultListTitle>
          </ResultListInfo>
          <ResultListMeta>
            <Tag color='success'>Approved</Tag>
            <ResultListMetaItem>Last updated: 2 Apr 2026</ResultListMetaItem>
          </ResultListMeta>
          <ResultListActions>
            <Button size='s' variant='outline' color='neutral'>
              Track
            </Button>
            <ResultListToggle />
          </ResultListActions>
        </ResultListHeader>
        <DemoDetails />
      </ResultListItem>
    </ResultList>
  );
}

export function ResultListDocuments() {
  return (
    <ResultList aria-label='Documents'>
      <ResultListItem>
        <ResultListHeader>
          <ResultListIcon color='warning'>
            <FileText />
          </ResultListIcon>
          <ResultListInfo>
            <ResultListRow>
              <ResultListTitle>Income certificate</ResultListTitle>
              <Tag variant='filled' color='success'>
                <Check aria-hidden='true' />
                Issued
              </Tag>
            </ResultListRow>
            <ResultListDepartment>Revenue Department</ResultListDepartment>
          </ResultListInfo>
          <ResultListMeta>
            <ResultListMetaItem>Issued: 5 Mar 2026</ResultListMetaItem>
            <ResultListMetaItem>Valid till: 5 Mar 2027</ResultListMetaItem>
          </ResultListMeta>
          <ResultListActions>
            <Button
              size='s'
              variant='outline'
              color='neutral'
              prefixIcon={<Download aria-hidden='true' />}
            >
              Download
            </Button>
            <ResultListToggle />
          </ResultListActions>
        </ResultListHeader>
        <DemoDetails />
      </ResultListItem>
    </ResultList>
  );
}

export function ResultListService() {
  return (
    <ResultList aria-label='Services'>
      <ResultListItem>
        <ResultListHeader>
          <ResultListIcon color='soft'>
            <Landmark />
          </ResultListIcon>
          <ResultListInfo>
            <ResultListTitle>Income certificate</ResultListTitle>
            <ResultListDepartment>Revenue Department</ResultListDepartment>
          </ResultListInfo>
          <ResultListMeta layout='inline'>
            <Tag color='neutral'>Paid</Tag>
            <ResultListMetaItem>₹120</ResultListMetaItem>
            <ResultListMetaItem>
              <Clock aria-hidden='true' />
              20 mins
            </ResultListMetaItem>
          </ResultListMeta>
          <ResultListActions>
            <Button size='s' variant='outline' color='neutral'>
              Apply
            </Button>
            <ResultListToggle />
          </ResultListActions>
        </ResultListHeader>
        <DemoDetails />
      </ResultListItem>
    </ResultList>
  );
}

export function ResultListGrievance() {
  return (
    <ResultList aria-label='Grievances'>
      <ResultListItem>
        <ResultListHeader>
          <ResultListIcon color='soft'>
            <MessageSquareWarning />
          </ResultListIcon>
          <ResultListInfo>
            <ResultListId>GRV-2026-04127</ResultListId>
            <ResultListRow>
              <ResultListTitle>Delay in income certificate</ResultListTitle>
              <Tag variant='filled'>Escalated</Tag>
            </ResultListRow>
          </ResultListInfo>
          <ResultListMeta>
            <Tag color='error'>3 days overdue</Tag>
          </ResultListMeta>
          <ResultListActions>
            <Button size='s' variant='outline' color='neutral'>
              Track
            </Button>
            <ResultListToggle />
          </ResultListActions>
        </ResultListHeader>
        <DemoDetails />
      </ResultListItem>
    </ResultList>
  );
}

export function ResultListPayment() {
  return (
    <ResultList aria-label='Payments'>
      <ResultListItem>
        <ResultListHeader>
          <ResultListIcon color='soft'>
            <IndianRupee />
          </ResultListIcon>
          <ResultListInfo>
            <ResultListId>TXN2026041200823</ResultListId>
            <ResultListTitle>Income certificate fee</ResultListTitle>
          </ResultListInfo>
          <ResultListMeta>
            <ResultListRow>
              <ResultListMetaItem className='text-neutral text-sm/5'>₹400</ResultListMetaItem>
              <Tag color='success'>Paid</Tag>
            </ResultListRow>
            <ResultListMetaItem>12 Apr 2026</ResultListMetaItem>
          </ResultListMeta>
          <ResultListActions>
            <Button
              size='s'
              variant='outline'
              color='neutral'
              prefixIcon={<Download aria-hidden='true' />}
            >
              Receipt
            </Button>
            <ResultListToggle />
          </ResultListActions>
        </ResultListHeader>
        <DemoDetails />
      </ResultListItem>
    </ResultList>
  );
}
