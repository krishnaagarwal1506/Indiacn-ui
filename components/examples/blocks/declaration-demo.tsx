'use client';

import { Declaration } from '@/components/blocks/declaration';
import { Body2 } from '@/components/ui/typography';

/** Stands in for a call to your server. */
const noop = () => undefined;

const DECLARATION = {
  clauses: [
    'All the information and particulars furnished in this application are true, complete and correct to the best of my knowledge and belief.',
    'I have not concealed, suppressed or misrepresented any material fact relevant to this application.',
    'All documents uploaded in support of this application are genuine, valid and have not been altered, tampered with or forged in any manner.',
    'I understand that the Income Certificate applied for shall be used only for lawful purposes as stated in this application.',
    'I authorise the Revenue Department and its officers to verify the particulars furnished herein from any source or record they deem necessary.',
    'I am fully aware that furnishing false information or suppressing material facts is a punishable offence under the law.',
    'In the event any information furnished is later found to be false or incorrect, I understand that the certificate issued is liable to be cancelled and appropriate legal action may be initiated against me.',
  ],
  warning: 'Furnishing false information is a punishable offence under the law.',
  footer: 'Revenue Department, Government of Maharashtra',
  onSubmit: noop,
};

export function DeclarationDefault() {
  return <Declaration {...DECLARATION} />;
}

export function DeclarationColumn() {
  return (
    <Declaration
      {...DECLARATION}
      layout='column'
      aside={
        <Body2 className='text-lg leading-7 text-inherit'>
          Check your answers before you sign. You cannot change them after you submit.
        </Body2>
      }
    />
  );
}

export function DeclarationFull() {
  return <Declaration {...DECLARATION} layout='full' />;
}

export function DeclarationAfterScroll() {
  return <Declaration {...DECLARATION} initialStep='agree' />;
}
