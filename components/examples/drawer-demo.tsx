'use client';
/* eslint-disable eslint-frontend-rules/enforce-typography-components */

import { Info } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerSubtitle,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer';

export function DrawerDefault() {
  return (
    <Drawer>
      <DrawerTrigger asChild>
        <Button variant='outline'>Open Drawer</Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Drawer</DrawerTitle>
        </DrawerHeader>
        <DrawerBody>
          <p>Some text as placeholder. In real life you can have the elements you have chosen.</p>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
}

export function DrawerSides() {
  return (
    <div className='flex flex-wrap gap-2'>
      {(['left', 'right', 'top', 'bottom'] as const).map(side => (
        <Drawer key={side}>
          <DrawerTrigger asChild>
            <Button variant='outline' size='s'>
              {side}
            </Button>
          </DrawerTrigger>
          <DrawerContent side={side}>
            <DrawerHeader>
              <DrawerTitle>Drawer {side}</DrawerTitle>
            </DrawerHeader>
            <DrawerBody>
              <p>Content slides in from the {side}.</p>
            </DrawerBody>
          </DrawerContent>
        </Drawer>
      ))}
    </div>
  );
}

export function DrawerStructured() {
  return (
    <Drawer>
      <DrawerTrigger asChild>
        <Button variant='outline'>Open structured drawer</Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle icon={<Info />}>Application details</DrawerTitle>
          <DrawerSubtitle>Review the information before you continue.</DrawerSubtitle>
        </DrawerHeader>
        <DrawerBody>
          <p>Body content scrolls when it is taller than the drawer.</p>
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose asChild>
            <Button variant='outline'>Cancel</Button>
          </DrawerClose>
          <DrawerClose asChild>
            <Button>Save</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

export function DrawerBodyScroll() {
  return (
    <Drawer>
      <DrawerTrigger asChild>
        <Button variant='outline'>Enable Body Scroll</Button>
      </DrawerTrigger>
      <DrawerContent bodyScroll>
        <DrawerHeader>
          <DrawerTitle>Body Scrolling</DrawerTitle>
        </DrawerHeader>
        <DrawerBody>
          <p>
            Try scrolling the rest of the page while this drawer is open. The backdrop is hidden and
            body scroll is enabled.
          </p>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
}
