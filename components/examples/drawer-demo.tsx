'use client';
/* eslint-disable eslint-frontend-rules/enforce-typography-components */

import { Info } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer';

export function DrawerDefault() {
  return (
    <Drawer>
      <DrawerTrigger asChild>
        <Button variant='outlined'>Open Drawer</Button>
      </DrawerTrigger>
      <DrawerContent aria-describedby={undefined}>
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
            <Button variant='outlined' size='sm'>
              {side}
            </Button>
          </DrawerTrigger>
          <DrawerContent side={side} aria-describedby={undefined}>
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
        <Button variant='outlined'>Open structured drawer</Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle icon={<Info />}>Application details</DrawerTitle>
          <DrawerDescription>Review the information before you continue.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <p>Body content scrolls when it is taller than the drawer.</p>
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose asChild>
            <Button variant='outlined'>Cancel</Button>
          </DrawerClose>
          <DrawerClose asChild>
            <Button>Save</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

export function DrawerNonModal() {
  return (
    <Drawer modal={false}>
      <DrawerTrigger asChild>
        <Button variant='outlined'>Open non-modal drawer</Button>
      </DrawerTrigger>
      <DrawerContent aria-describedby={undefined}>
        <DrawerHeader>
          <DrawerTitle>Filters</DrawerTitle>
        </DrawerHeader>
        <DrawerBody>
          <p>
            The page stays usable while this drawer is open: there is no backdrop, the page scrolls,
            and you can click or Tab to anything on it. Close the drawer with Escape or the close
            button.
          </p>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
}
