'use client';

import {
  ChevronRight,
  CircleAlert,
  CircleCheck,
  FileText,
  Mail,
  MessageSquare,
  Send,
  Settings,
  TriangleAlert,
  User,
} from 'lucide-react';
import { useId, useState } from 'react';

import {
  List,
  ListItem,
  ListItemCheck,
  ListItemEnd,
  ListItemIndicator,
  ListItemRow,
  ListItemStart,
} from '@/components/ui/list';
import { Tag } from '@/components/ui/tag';
import { Toggle } from '@/components/ui/toggle';

export function ListDefault() {
  return (
    <List className='w-full max-w-sm'>
      <ListItem>
        <ListItemRow>
          <ListItemStart>
            <User className='size-4' aria-hidden />
            Profile
          </ListItemStart>
          <ListItemEnd>
            <ChevronRight className='size-4' aria-hidden />
          </ListItemEnd>
        </ListItemRow>
      </ListItem>
      <ListItem>
        <ListItemRow>
          <ListItemStart>
            <FileText className='size-4' aria-hidden />
            Documents
          </ListItemStart>
          <ListItemEnd>12</ListItemEnd>
        </ListItemRow>
      </ListItem>
      <ListItem>
        <ListItemRow>
          <ListItemStart>
            <Settings className='size-4' aria-hidden />
            Settings
          </ListItemStart>
          <ListItemEnd>
            <ChevronRight className='size-4' aria-hidden />
          </ListItemEnd>
        </ListItemRow>
      </ListItem>
      <ListItem>
        <ListItemRow disabled>
          <ListItemStart>A disabled item</ListItemStart>
        </ListItemRow>
      </ListItem>
    </List>
  );
}

export function ListSizes() {
  return (
    <div className='grid w-full max-w-3xl gap-6 sm:grid-cols-2'>
      {(['s', 'm', 'l', 'xl'] as const).map(size => (
        <List key={size} size={size}>
          <ListItem>
            <ListItemRow>
              <ListItemStart>Size {size}</ListItemStart>
              <ListItemEnd>Value</ListItemEnd>
            </ListItemRow>
          </ListItem>
          <ListItem>
            <ListItemRow>
              <ListItemStart>Second item</ListItemStart>
              <ListItemEnd>Value</ListItemEnd>
            </ListItemRow>
          </ListItem>
        </List>
      ))}
    </div>
  );
}

export function ListStatus() {
  return (
    <div className='grid w-full max-w-sm gap-6'>
      <List status='error'>
        <ListItem>
          <ListItemRow>
            <ListItemStart>
              <CircleAlert className='size-4' aria-hidden />
              Error item
            </ListItemStart>
            <ListItemEnd>Value</ListItemEnd>
          </ListItemRow>
        </ListItem>
        <ListItem>
          <ListItemRow>
            <ListItemStart>Second item</ListItemStart>
            <ListItemEnd>Value</ListItemEnd>
          </ListItemRow>
        </ListItem>
      </List>
      <List status='success'>
        <ListItem>
          <ListItemRow>
            <ListItemStart>
              <CircleCheck className='size-4' aria-hidden />
              Success item
            </ListItemStart>
            <ListItemEnd>Value</ListItemEnd>
          </ListItemRow>
        </ListItem>
        <ListItem>
          <ListItemRow>
            <ListItemStart>Second item</ListItemStart>
            <ListItemEnd>Value</ListItemEnd>
          </ListItemRow>
        </ListItem>
      </List>
      <List status='warning'>
        <ListItem>
          <ListItemRow>
            <ListItemStart>
              <TriangleAlert className='size-4' aria-hidden />
              Warning item
            </ListItemStart>
            <ListItemEnd>Value</ListItemEnd>
          </ListItemRow>
        </ListItem>
        <ListItem>
          <ListItemRow>
            <ListItemStart>Second item</ListItemStart>
            <ListItemEnd>Value</ListItemEnd>
          </ListItemRow>
        </ListItem>
      </List>
    </div>
  );
}

const SINGLE_OPTIONS = ['Email', 'SMS', 'Post'] as const;

export function ListSingleSelect() {
  return (
    <List
      type='single'
      defaultValue='Email'
      className='w-full max-w-sm'
      aria-label='Contact method'
    >
      {SINGLE_OPTIONS.map(option => (
        <ListItem key={option}>
          <ListItemRow value={option}>
            <ListItemStart>{option}</ListItemStart>
            <ListItemEnd>
              <ListItemCheck />
            </ListItemEnd>
          </ListItemRow>
        </ListItem>
      ))}
    </List>
  );
}

export function ListSingleSelectSupportingText() {
  const [value, setValue] = useState('Email');
  const options = [
    { name: 'Email', hint: 'Inbox', Icon: Mail },
    { name: 'SMS', hint: 'Mobile', Icon: MessageSquare },
    { name: 'Post', hint: '7 days', Icon: Send },
  ];

  return (
    <List
      type='single'
      value={value}
      onValueChange={setValue}
      className='w-full max-w-sm'
      aria-label='Contact method'
    >
      {options.map(({ name, hint, Icon }) => (
        <ListItem key={name}>
          <ListItemRow value={name}>
            <ListItemStart>
              <Icon className='size-5' aria-hidden />
              {name}
            </ListItemStart>
            <ListItemEnd>{hint}</ListItemEnd>
          </ListItemRow>
        </ListItem>
      ))}
    </List>
  );
}

export function ListSingleSelectRadio() {
  return (
    <List
      type='single'
      defaultValue='Email'
      className='w-full max-w-sm'
      aria-label='Contact method'
    >
      {SINGLE_OPTIONS.map(option => (
        <ListItem key={option}>
          <ListItemRow value={option}>
            <ListItemStart>
              <ListItemIndicator type='radio' />
              {option}
            </ListItemStart>
          </ListItemRow>
        </ListItem>
      ))}
    </List>
  );
}

const MULTI_OPTIONS = ['Aadhaar card', 'PAN card', 'Passport', 'Voter ID'] as const;

export function ListMultiSelect() {
  const [selected, setSelected] = useState<string[]>(['PAN card']);

  return (
    <List
      type='multiple'
      value={selected}
      onValueChange={setSelected}
      className='w-full max-w-sm'
      aria-label='Documents'
    >
      {MULTI_OPTIONS.map(option => (
        <ListItem key={option}>
          <ListItemRow value={option}>
            <ListItemStart>
              <ListItemIndicator />
              {option}
            </ListItemStart>
          </ListItemRow>
        </ListItem>
      ))}
    </List>
  );
}

export function ListSwitch() {
  const id = useId();

  return (
    <List className='w-full max-w-sm' aria-label='Notifications'>
      <ListItem>
        <ListItemRow asChild>
          <label htmlFor={`${id}-row`}>
            <ListItemStart>Whole row toggles</ListItemStart>
            <ListItemEnd>
              <Toggle id={`${id}-row`} defaultChecked />
            </ListItemEnd>
          </label>
        </ListItemRow>
      </ListItem>
      <ListItem>
        <ListItemRow asChild interactive={false}>
          <div>
            <ListItemStart id={`${id}-only-label`}>Only the switch toggles</ListItemStart>
            <ListItemEnd>
              <Toggle aria-labelledby={`${id}-only-label`} />
            </ListItemEnd>
          </div>
        </ListItemRow>
      </ListItem>
    </List>
  );
}

export function ListWithTags() {
  return (
    <List className='w-full max-w-sm'>
      <ListItem>
        <ListItemRow>
          <ListItemStart>A list item</ListItemStart>
          <ListItemEnd>
            <Tag variant='filled'>14</Tag>
          </ListItemEnd>
        </ListItemRow>
      </ListItem>
      <ListItem>
        <ListItemRow>
          <ListItemStart>A second item</ListItemStart>
          <ListItemEnd>
            <Tag variant='filled'>2</Tag>
          </ListItemEnd>
        </ListItemRow>
      </ListItem>
      <ListItem>
        <ListItemRow>
          <ListItemStart>A third item</ListItemStart>
          <ListItemEnd>
            <Tag variant='filled'>1</Tag>
          </ListItemEnd>
        </ListItemRow>
      </ListItem>
    </List>
  );
}
