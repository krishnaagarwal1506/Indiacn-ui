import { ReactNode } from 'react';

import { SectionTitle } from '@/components/blocks/portal-shell/titles';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Body2 } from '@/components/ui/typography';

import type { IMessage } from '@/components/blocks/message-templates/types';

interface IMessagePreviewProps {
  message: IMessage;
  from: string;
  to: string;
  date: string;
  /** Tab shown first. */
  defaultView?: 'email' | 'text' | 'sms';
  /** Language of the message, when it is not the language of the page. */
  lang?: string;
}

/** One line of the email's header. */
function MetaLine({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Body2 className='m-0 break-words text-neutral-700'>
      {label}: {children}
    </Body2>
  );
}

/** Shows staff what a message looks like: the email in a sandboxed frame, its text part and the SMS. */
function MessagePreview({
  message,
  from,
  to,
  date,
  defaultView = 'email',
  lang,
}: IMessagePreviewProps) {
  return (
    <div className='bg-neutral-0 shadow-l2 mx-auto w-full max-w-[45rem] overflow-hidden rounded-xl'>
      <div className='flex flex-col gap-2 border-b border-neutral-300 p-5'>
        <SectionTitle lang={lang} className='break-words'>
          {message.subject}
        </SectionTitle>
        <div>
          <MetaLine label='From'>{from}</MetaLine>
          <MetaLine label='To'>{to}</MetaLine>
          <MetaLine label='Date'>{date}</MetaLine>
        </div>
      </div>
      <Tabs defaultValue={defaultView}>
        <TabsList aria-label='Message format' className='mobile:px-1 px-5'>
          <TabsTrigger value='email' className='mobile:h-11'>
            Email
          </TabsTrigger>
          <TabsTrigger value='text' className='mobile:h-11'>
            Plain text
          </TabsTrigger>
          <TabsTrigger value='sms' className='mobile:h-11'>
            SMS
          </TabsTrigger>
        </TabsList>
        <TabsContent value='email' className='p-0'>
          {/* An empty sandbox: no scripts, forms, pop-ups or access to this page. */}
          <iframe
            sandbox=''
            srcDoc={message.html}
            title={`Email preview: ${message.subject}`}
            className='block h-[46rem] w-full border-0'
          />
        </TabsContent>
        <TabsContent value='text' className='p-5'>
          <div lang={lang} className='text-neutral text-sm/6 break-words whitespace-pre-wrap'>
            {message.text}
          </div>
        </TabsContent>
        <TabsContent value='sms' className='flex flex-col items-start gap-2 p-5'>
          <div
            lang={lang}
            className='text-neutral max-w-[min(28rem,100%)] rounded-xl bg-neutral-100 px-4 py-3 text-base/6 wrap-anywhere'
          >
            {message.sms}
          </div>
          <Body2 className='m-0 text-neutral-700'>{message.sms.length} characters</Body2>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export type { IMessagePreviewProps };
export { MessagePreview };
