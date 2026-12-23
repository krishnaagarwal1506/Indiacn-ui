'use client';
/* eslint-disable eslint-frontend-rules/enforce-typography-components */

import { CircleCheck, Info, TriangleAlert } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Modal,
  ModalBody,
  ModalBodyTitle,
  ModalClose,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalImage,
  ModalSubHeading,
  ModalTitle,
  ModalTrigger,
} from '@/components/ui/modal';

export function ModalDefault() {
  return (
    <Modal>
      <ModalTrigger asChild>
        <Button>Open Modal</Button>
      </ModalTrigger>
      <ModalContent aria-describedby={undefined}>
        <ModalHeader>
          <ModalTitle>Modal Title</ModalTitle>
        </ModalHeader>
        <ModalBody>
          <p className='text-sm'>
            This is the modal body content. You can place any content here including forms, text,
            images, and other components.
          </p>
        </ModalBody>
        <ModalFooter>
          <ModalClose asChild>
            <Button variant='outline'>Cancel</Button>
          </ModalClose>
          <Button>Save Changes</Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

export function ModalSizes() {
  return (
    <div className='flex flex-wrap gap-2'>
      {(['s', 'm', 'l'] as const).map(size => (
        <Modal key={size}>
          <ModalTrigger asChild>
            <Button variant='outline'>{size.toUpperCase()}</Button>
          </ModalTrigger>
          <ModalContent size={size} aria-describedby={undefined}>
            <ModalHeader>
              <ModalTitle>{size.toUpperCase()} Modal</ModalTitle>
            </ModalHeader>
            <ModalBody>
              <p className='text-sm'>
                This is a {size} sized modal ({{ s: '360px', m: '500px', l: '800px' }[size]}).
              </p>
            </ModalBody>
            <ModalFooter>
              <ModalClose asChild>
                <Button>Close</Button>
              </ModalClose>
            </ModalFooter>
          </ModalContent>
        </Modal>
      ))}
    </div>
  );
}

export function ModalBackdrops() {
  return (
    <div className='flex flex-wrap gap-2'>
      {(['25', '50', '75', 'blur'] as const).map(backdrop => (
        <Modal key={backdrop}>
          <ModalTrigger asChild>
            <Button variant='outline'>{backdrop === 'blur' ? 'Blur' : `${backdrop}%`}</Button>
          </ModalTrigger>
          <ModalContent size='s' backdrop={backdrop}>
            <ModalHeader action={<ModalSubHeading>Action</ModalSubHeading>}>
              <ModalTitle icon={<Info />}>
                {backdrop === 'blur' ? 'Blur' : `${backdrop}%`} Backdrop
              </ModalTitle>
              <ModalDescription>Write description here</ModalDescription>
            </ModalHeader>
            <ModalBody>
              <p className='text-sm'>
                {backdrop === 'blur'
                  ? 'The content underneath is blurred.'
                  : `The overlay is ${backdrop}% black.`}
              </p>
            </ModalBody>
            <ModalFooter>
              <ModalClose asChild>
                <Button>Close</Button>
              </ModalClose>
            </ModalFooter>
          </ModalContent>
        </Modal>
      ))}
    </div>
  );
}

export function ModalWithIcon() {
  return (
    <Modal>
      <ModalTrigger asChild>
        <Button variant='outline'>With icon and subtitle</Button>
      </ModalTrigger>
      <ModalContent>
        <ModalHeader>
          <ModalTitle icon={<Info />}>Application details</ModalTitle>
          <ModalDescription>Review the details before you continue.</ModalDescription>
        </ModalHeader>
        <ModalBody>
          <ModalBodyTitle>Section heading</ModalBodyTitle>
          <p>Body text sits under a 16px section heading.</p>
        </ModalBody>
        <ModalFooter>
          <ModalClose asChild>
            <Button variant='outline'>Cancel</Button>
          </ModalClose>
          <Button>Continue</Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

export function ModalHeaderImage() {
  return (
    <Modal>
      <ModalTrigger asChild>
        <Button variant='outline'>Header image</Button>
      </ModalTrigger>
      <ModalContent>
        <ModalImage src='/svg/chakra-bg.svg' alt='' />
        <ModalHeader>
          <ModalTitle>Welcome aboard</ModalTitle>
          <ModalDescription>A 15rem hero image sits above the header.</ModalDescription>
        </ModalHeader>
        <ModalBody>
          <p>Use the image to introduce a feature or announce a service.</p>
        </ModalBody>
        <ModalFooter>
          <ModalClose asChild>
            <Button>Got it</Button>
          </ModalClose>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

export function ModalCentered() {
  return (
    <Modal>
      <ModalTrigger asChild>
        <Button variant='outline'>Centered content</Button>
      </ModalTrigger>
      <ModalContent size='s' centered>
        <ModalHeader>
          <ModalTitle icon={<CircleCheck />}>Payment received</ModalTitle>
          <ModalDescription>Your receipt has been emailed to you.</ModalDescription>
        </ModalHeader>
        <ModalBody>
          <p>Reference number 2026-0001234.</p>
        </ModalBody>
        <ModalFooter>
          <ModalClose asChild>
            <Button>Done</Button>
          </ModalClose>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

export function ModalDanger() {
  return (
    <Modal>
      <ModalTrigger asChild>
        <Button variant='outline'>Danger modal</Button>
      </ModalTrigger>
      <ModalContent size='s' status='error'>
        <ModalHeader>
          <ModalTitle icon={<TriangleAlert />}>Delete application?</ModalTitle>
          <ModalDescription>This action cannot be undone.</ModalDescription>
        </ModalHeader>
        <ModalBody>
          <p>The draft and all uploaded documents will be removed.</p>
        </ModalBody>
        <ModalFooter>
          <ModalClose asChild>
            <Button variant='outline'>Cancel</Button>
          </ModalClose>
          <Button color='danger'>Delete</Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

export function ModalScrollable() {
  return (
    <Modal>
      <ModalTrigger asChild>
        <Button variant='outline'>Scrollable Modal</Button>
      </ModalTrigger>
      <ModalContent aria-describedby={undefined}>
        <ModalHeader>
          <ModalTitle>Scrollable Content</ModalTitle>
        </ModalHeader>
        <ModalBody>
          <div className='space-y-4'>
            {Array.from({ length: 10 }, (_, i) => (
              <p key={i} className='text-sm'>
                This is paragraph {i + 1} of the scrollable content. When the content is taller than
                the viewport allows, the body scrolls while the header and footer stay in view.
              </p>
            ))}
          </div>
        </ModalBody>
        <ModalFooter>
          <ModalClose asChild>
            <Button>Close</Button>
          </ModalClose>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
