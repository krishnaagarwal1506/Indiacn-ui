'use client';

import {
  ArrowLeft,
  ChevronRight,
  Footprints,
  Mail,
  MapPin,
  MessagesSquare,
  Phone,
  SendHorizontal,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import {
  ChangeEvent,
  FormEvent,
  ReactNode,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';

import {
  FlowActions,
  FlowHeader,
  FlowShell,
  type IFlowShellProps,
  SectionTitle,
} from '@/components/blocks/portal-shell';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Alert, AlertContent, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  EmptyState,
  EmptyStateDescription,
  EmptyStateMedia,
  EmptyStateTitle,
} from '@/components/ui/empty-state';
import { FormField } from '@/components/ui/form-field';
import { Input, InputMessage } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Link } from '@/components/ui/link';
import { matchesSearch, Search } from '@/components/ui/search';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Body1, Body2, Body3, Label1, Label2 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 pattern "Feedback & Communication / Contact & Support": help centre
 * landing, article, contact options, live chat (start and active), complaint
 * and Common Service Centre locator.
 *
 * Beyond 3.4: UX4G shows no chat transcript, no result after a complaint and
 * no empty search. Those are added here, and its Yes/No pop-up after a chat is
 * part of the page, so nothing covers the content.
 */

const ACTION_FAILED = 'Something went wrong. Please try again.';
const MESSAGE_MAX = 500;
const DESCRIPTION_MAX = 1000;
/** How near the end of the chat, in pixels, still counts as reading the latest message. */
const CHAT_END_GAP = 80;

type THelpView =
  | 'landing'
  | 'article'
  | 'contact'
  | 'chat'
  | 'chat-active'
  | 'chat-ended'
  | 'complaint'
  | 'centres';

interface IHelpArticle {
  id: string;
  title: string;
  body: ReactNode;
}

interface IHelpCategory {
  id: string;
  title: string;
  articles: IHelpArticle[];
}

interface IHelpChannels {
  phone?: { number: string; note: string };
  email?: { address: string; note: string };
  /** Leave out to hide live chat. */
  chat?: { available: boolean; note: string };
}

interface IChatMessage {
  id: string;
  from: 'citizen' | 'agent';
  /** Name shown above the message. */
  author: string;
  text: string;
  /** Time to show, such as `10:42 AM`. */
  time: string;
}

interface IServiceCentre {
  id: string;
  name: string;
  address: string;
  /** Distance and opening hours. */
  note?: string;
  /** Link to a map. Opens in a new tab. */
  directionsHref?: string;
}

interface IComplaint {
  subject: string;
  category: string;
  description: string;
}

/** What a callback may answer. `error` is shown to the citizen and nothing else happens. */
interface IHelpActionResult {
  error?: string;
}

interface IComplaintResult extends IHelpActionResult {
  /** Reference number shown once the complaint is in. */
  reference?: string;
}

type TAnswer<TResult> = TResult | void | Promise<TResult | void>;

interface IHelpCentreProps extends Pick<IFlowShellProps, 'layout' | 'aside' | 'header' | 'footer'> {
  categories: IHelpCategory[];
  channels: IHelpChannels;
  /** Conversation so far, oldest first. The app adds each new message here. */
  messages: IChatMessage[];
  centres: IServiceCentre[];
  /** Send a message to the agent, then add it to `messages`. */
  onSendMessage: (text: string) => TAnswer<IHelpActionResult>;
  onSubmitComplaint: (complaint: IComplaint) => TAnswer<IComplaintResult>;
  /** Screen to start on. */
  defaultView?: THelpView;
  /** Article to show when `defaultView` is `article`. */
  defaultArticleId?: string;
  onViewChange?: (view: THelpView, articleId?: string) => void;
  homeHref?: string;
  complaintCategories?: string[];
  /** Line under the complaint heading. Say how soon you reply. */
  complaintNote?: string;
  onStartChat?: () => TAnswer<IHelpActionResult>;
  onEndChat?: () => void;
  onRateChat?: (helpful: boolean) => void;
  /** Name of the agent who is typing. */
  agentTyping?: string;
  /** Search on the server and update `centres`. Without it the list is filtered on the page. */
  onSearchCentres?: (query: string) => TAnswer<IHelpActionResult>;
}

const DEFAULT_COMPLAINT_CATEGORIES = [
  'Technical issue',
  'Payment problem',
  'Service delay',
  'Other',
];

/** Runs one action at a time and keeps its pending state and error. */
function useAction() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();
  const busy = useRef(false);

  /** Resolves to the answer, or to `undefined` when the action failed or was already running. */
  const run = useCallback(
    async <TResult extends IHelpActionResult>(action: () => TAnswer<TResult>) => {
      if (busy.current) return undefined;
      busy.current = true;
      setPending(true);
      setError(undefined);
      const answer = await Promise.resolve()
        .then(action)
        .catch(() => ({ error: ACTION_FAILED }) as TResult);
      busy.current = false;
      setPending(false);
      if (answer?.error) {
        setError(answer.error);
        return undefined;
      }
      return answer ?? ({} as TResult);
    },
    [],
  );

  return { pending, error, run };
}

/** An error that belongs to the whole form. */
function ActionError({ children }: { children?: ReactNode }) {
  return (
    <div role='alert' className='empty:hidden'>
      {children && <InputMessage status='error'>{children}</InputMessage>}
    </div>
  );
}

/** Goes to the screen before. */
function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <Button
      variant='text'
      prefixIcon={<ArrowLeft aria-hidden />}
      onClick={onClick}
      className='mobile:min-h-11 -ml-4 self-start'
    >
      Back
    </Button>
  );
}

/** Opens an article. A button, because it changes the screen and not the address. */
function ArticleButton({
  article,
  onOpen,
}: {
  article: IHelpArticle;
  onOpen: (id: string) => void;
}) {
  const handleClick = useCallback(() => onOpen(article.id), [onOpen, article.id]);

  return (
    <Link asChild size='s' className='min-h-11 w-full justify-between gap-3 text-left'>
      <button type='button' onClick={handleClick}>
        {article.title}
        <ChevronRight aria-hidden className='size-4 shrink-0' />
      </button>
    </Link>
  );
}

interface IScreenProps {
  /** Move focus to the heading, so a screen reader hears the new screen. */
  focusOnMount?: boolean;
}

interface IHelpLandingProps extends IScreenProps {
  categories: IHelpCategory[];
  onOpenArticle: (id: string) => void;
  onContact: () => void;
}

/** Search and categories of help articles. */
function HelpLanding({ categories, onOpenArticle, onContact, focusOnMount }: IHelpLandingProps) {
  const [query, setQuery] = useState('');
  const handleQuery = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => setQuery(event.target.value),
    [],
  );
  const handleClear = useCallback(() => setQuery(''), []);

  const searching = query.trim() !== '';
  const results = searching
    ? categories.flatMap(category =>
        category.articles.filter(article =>
          matchesSearch(`${article.title} ${category.title}`, query, 'contains'),
        ),
      )
    : [];
  const count = `${results.length} ${results.length === 1 ? 'article' : 'articles'} found`;

  return (
    <>
      <FlowHeader
        focusOnMount={focusOnMount}
        title='Help centre'
        description='Find answers to common questions or contact our support team.'
      />
      <Search
        size='l'
        label='Search help articles'
        placeholder='For example, track my application'
        value={query}
        onChange={handleQuery}
        onClear={handleClear}
      />
      <Label2 role='status' className='sr-only'>
        {searching ? count : ''}
      </Label2>
      {searching ? (
        <section className='flex flex-col gap-3'>
          <SectionTitle>{results.length > 0 ? count : 'No articles found'}</SectionTitle>
          {results.length > 0 ? (
            <ul role='list' className='flex flex-col divide-y divide-neutral-200'>
              {results.map(article => (
                <li key={article.id}>
                  <ArticleButton article={article} onOpen={onOpenArticle} />
                </li>
              ))}
            </ul>
          ) : (
            <Body2 className='text-neutral-700'>
              Try other words, or contact our support team below.
            </Body2>
          )}
        </section>
      ) : (
        <section className='flex flex-col gap-3'>
          <SectionTitle>Browse by category</SectionTitle>
          <Accordion type='single' collapsible>
            {categories.map(category => (
              <AccordionItem key={category.id} value={category.id}>
                <AccordionTrigger className='gap-3 text-left'>{category.title}</AccordionTrigger>
                <AccordionContent className='pt-0'>
                  <ul role='list' className='flex flex-col'>
                    {category.articles.map(article => (
                      <li key={article.id}>
                        <ArticleButton article={article} onOpen={onOpenArticle} />
                      </li>
                    ))}
                  </ul>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>
      )}
      <FlowActions className='mobile:flex-col-reverse items-center'>
        <Button onClick={onContact}>Contact support</Button>
        <Body2 className='text-neutral-700'>Did not find an answer?</Body2>
      </FlowActions>
    </>
  );
}

interface IHelpArticleScreenProps extends IScreenProps {
  article: IHelpArticle;
  category: IHelpCategory;
  onHelpHome: () => void;
  onContact: () => void;
  homeHref?: string;
}

/** One article, with the others of its category below it. */
function HelpArticleScreen({
  article,
  category,
  onHelpHome,
  onContact,
  homeHref = '/',
  focusOnMount,
}: IHelpArticleScreenProps) {
  const related = category.articles.filter(({ id }) => id !== article.id);

  return (
    <>
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href={homeHref}>Home</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <Link asChild color='neutral' size='s' className='font-normal'>
              <button type='button' onClick={onHelpHome}>
                Help
              </button>
            </Link>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{category.title}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <FlowHeader focusOnMount={focusOnMount} title={article.title} />
      <div className='flex flex-col gap-3 text-base leading-6 text-neutral-700'>{article.body}</div>
      {related.length > 0 && (
        <section className='flex flex-col gap-3'>
          <SectionTitle>Related questions</SectionTitle>
          <Accordion type='multiple'>
            {related.map(({ id, title, body }) => (
              <AccordionItem key={id} value={id}>
                <AccordionTrigger className='gap-3 text-left'>{title}</AccordionTrigger>
                <AccordionContent className='flex flex-col gap-3 pt-0 text-neutral-700'>
                  {body}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>
      )}
      <FlowActions className='mobile:flex-col-reverse items-center'>
        <Button onClick={onContact}>Contact support</Button>
        <Body2 className='text-neutral-700'>Still need help?</Body2>
      </FlowActions>
    </>
  );
}

/** One way to reach the support team. */
function ChannelRow({
  icon,
  title,
  note,
  children,
}: {
  icon: ReactNode;
  title: string;
  note: ReactNode;
  children: ReactNode;
}) {
  return (
    <li className='mobile:flex-col mobile:items-stretch flex items-center justify-between gap-4 rounded-lg border border-neutral-200 p-4'>
      <div className='flex min-w-0 items-center gap-4'>
        <div
          aria-hidden
          className='bg-primary-50 text-primary-800 flex size-10 shrink-0 items-center justify-center rounded-full [&>svg]:size-5'
        >
          {icon}
        </div>
        <div className='flex min-w-0 flex-col gap-1'>
          <Label1 className='text-neutral text-base leading-6 font-semibold'>{title}</Label1>
          <Body2 className='break-words text-neutral-700'>{note}</Body2>
        </div>
      </div>
      {children}
    </li>
  );
}

interface IContactOptionsProps extends IScreenProps {
  channels: IHelpChannels;
  onBack: () => void;
  onChat: () => void;
  onComplaint: () => void;
  onFindCentre: () => void;
}

/** Phone, chat, email and walk-in support. */
function ContactOptions({
  channels: { phone, chat, email },
  onBack,
  onChat,
  onComplaint,
  onFindCentre,
  focusOnMount,
}: IContactOptionsProps) {
  return (
    <>
      <BackButton onClick={onBack} />
      <FlowHeader
        focusOnMount={focusOnMount}
        title='Still need help?'
        description='Contact our support team. We are here to help.'
      />
      <ul role='list' className='flex flex-col gap-3'>
        {phone && (
          <ChannelRow
            icon={<Phone />}
            title='Phone support'
            note={
              <>
                {phone.number}
                <br />
                {phone.note}
              </>
            }
          >
            <Button asChild className='mobile:min-h-11'>
              <a href={`tel:${phone.number.replace(/[^\d+]/g, '')}`}>Call now</a>
            </Button>
          </ChannelRow>
        )}
        {chat && (
          <ChannelRow icon={<MessagesSquare />} title='Live chat' note={chat.note}>
            <Button onClick={onChat} disabled={!chat.available} className='mobile:min-h-11'>
              Start chat
            </Button>
          </ChannelRow>
        )}
        {email && (
          <ChannelRow
            icon={<Mail />}
            title='Email support'
            note={
              <>
                {email.address}
                <br />
                {email.note}
              </>
            }
          >
            <Button asChild className='mobile:min-h-11'>
              <a href={`mailto:${email.address}`}>Send email</a>
            </Button>
          </ChannelRow>
        )}
        <ChannelRow
          icon={<Footprints />}
          title='Walk-in centre'
          note='Visit your nearest Common Service Centre'
        >
          <Button variant='outline' onClick={onFindCentre} className='mobile:min-h-11'>
            Find a centre
          </Button>
        </ChannelRow>
      </ul>
      <Link asChild size='s' className='min-h-11 self-center text-center'>
        <button type='button' onClick={onComplaint}>
          File a complaint about this portal
        </button>
      </Link>
    </>
  );
}

interface ILiveChatStartProps extends IScreenProps {
  channels: IHelpChannels;
  onBack: () => void;
  onStarted: () => void;
  onStartChat?: () => TAnswer<IHelpActionResult>;
}

/** Says whether an agent is free, and starts the chat. */
function LiveChatStart({
  channels: { chat, email },
  onBack,
  onStarted,
  onStartChat,
  focusOnMount,
}: ILiveChatStartProps) {
  const { pending, error, run } = useAction();
  const available = chat?.available ?? false;
  const handleStart = useCallback(async () => {
    if (await run(() => onStartChat?.())) onStarted();
  }, [run, onStartChat, onStarted]);

  return (
    <>
      <BackButton onClick={onBack} />
      <FlowHeader
        focusOnMount={focusOnMount}
        title='Live chat support'
        description='Chat with a support agent for help with your application.'
      />
      <Alert
        type='system'
        status={available ? 'success' : 'warning'}
        statusLabel={false}
        className='rounded-lg px-4'
      >
        <AlertContent className='flex-col gap-1'>
          <AlertTitle>{available ? 'An agent is available' : 'No agent is available'}</AlertTitle>
          {chat && <AlertDescription>{chat.note}</AlertDescription>}
        </AlertContent>
      </Alert>
      <Body1 className='text-neutral-700'>
        Keep your application number ready. Never share your password, PIN or OTP in the chat.
      </Body1>
      <ActionError>{error}</ActionError>
      <FlowActions>
        <Button onClick={handleStart} loading={pending} disabled={!available}>
          Start chat session
        </Button>
        {email && (
          <Button asChild variant='outline'>
            <a href={`mailto:${email.address}`}>Email support instead</a>
          </Button>
        )}
      </FlowActions>
    </>
  );
}

/** One message of the chat. */
function ChatMessage({ message: { from, author, text, time } }: { message: IChatMessage }) {
  const own = from === 'citizen';

  return (
    <li
      className={cn('flex max-w-[85%] flex-col gap-1', own ? 'items-end self-end' : 'self-start')}
    >
      <Label2 className='text-neutral-700'>
        {author}, {time}
      </Label2>
      <Body2
        className={cn(
          'w-fit rounded-lg px-3 py-2 wrap-anywhere whitespace-pre-line',
          own ? 'bg-primary text-primary-foreground' : 'bg-neutral-subtle text-neutral',
        )}
      >
        {text}
      </Body2>
    </li>
  );
}

interface ILiveChatProps extends IScreenProps {
  messages: IChatMessage[];
  onSendMessage: (text: string) => TAnswer<IHelpActionResult>;
  onEnd: () => void;
  agentTyping?: string;
}

/** The conversation. New messages are read out by the log when the screen reader is free. */
function LiveChat({ messages, onSendMessage, onEnd, agentTyping, focusOnMount }: ILiveChatProps) {
  const inputId = useId();
  const [text, setText] = useState('');
  const { pending, error, run } = useAction();
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const atEnd = useRef(true);

  // Follow the conversation, unless the citizen has scrolled up to read.
  useEffect(() => {
    const log = logRef.current;
    if (log && atEnd.current) log.scrollTop = log.scrollHeight;
  }, [messages.length]);

  const handleScroll = useCallback(() => {
    const log = logRef.current;
    if (log) atEnd.current = log.scrollHeight - log.scrollTop - log.clientHeight < CHAT_END_GAP;
  }, []);
  const handleText = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => setText(event.target.value),
    [],
  );
  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const message = text.trim();
    inputRef.current?.focus();
    if (!message) return;
    atEnd.current = true;
    if (!(await run(() => onSendMessage(message)))) return;
    // Keep anything typed while the message was on its way.
    setText(current => (current.trim() === message ? '' : current));
  };

  return (
    <>
      <div className='flex flex-wrap items-start justify-between gap-3'>
        <FlowHeader focusOnMount={focusOnMount} title='Live chat support' />
        <Button variant='outline' color='danger' onClick={onEnd} className='mobile:min-h-11'>
          End chat
        </Button>
      </div>
      <div
        ref={logRef}
        role='log'
        aria-label='Chat messages'
        // Lets the keyboard scroll the conversation.
        tabIndex={0}
        onScroll={handleScroll}
        className='focus-visible:shadow-focus-ring bg-neutral-0 h-80 overflow-y-auto rounded-lg border border-neutral-200 p-4 focus-visible:outline-hidden'
      >
        <ul role='list' className='flex min-h-full flex-col justify-end gap-4'>
          {messages.map(message => (
            <ChatMessage key={message.id} message={message} />
          ))}
        </ul>
      </div>
      <Body3 role='status' className='-mt-4 min-h-4 text-neutral-700'>
        {agentTyping ? `${agentTyping} is typing` : ''}
      </Body3>
      <form onSubmit={handleSubmit} className='-mt-2 flex flex-col gap-1'>
        <Label htmlFor={inputId}>Your message</Label>
        <div className='flex items-center gap-2'>
          <Input
            ref={inputRef}
            id={inputId}
            value={text}
            onChange={handleText}
            maxLength={MESSAGE_MAX}
            autoComplete='off'
            status={error ? 'error' : 'default'}
            aria-describedby={error ? `${inputId}-error` : undefined}
            containerClassName='min-w-0 flex-1'
          />
          <Button
            type='submit'
            iconButton
            loading={pending}
            aria-label='Send message'
            className='mobile:size-12'
          >
            <SendHorizontal aria-hidden />
          </Button>
        </div>
        <div id={`${inputId}-error`}>
          <ActionError>{error}</ActionError>
        </div>
      </form>
    </>
  );
}

interface ILiveChatEndedProps extends IScreenProps {
  onDone: () => void;
  onRate?: (helpful: boolean) => void;
}

/** Asks how the chat went. */
function LiveChatEnded({ onDone, onRate, focusOnMount }: ILiveChatEndedProps) {
  const [rated, setRated] = useState(false);
  const thanksRef = useRef<HTMLDivElement>(null);
  const rate = (helpful: boolean) => {
    setRated(true);
    onRate?.(helpful);
    // The pressed button goes away, so move on to the reply.
    thanksRef.current?.focus();
  };
  const handleYes = () => rate(true);
  const handleNo = () => rate(false);

  return (
    <>
      <FlowHeader
        focusOnMount={focusOnMount}
        tone='success'
        title='Your chat has ended'
        description='Thank you for talking to our support team.'
      />
      {onRate && (
        <section className='flex flex-col items-center gap-4 rounded-lg border border-neutral-200 p-4'>
          <SectionTitle>How was your experience?</SectionTitle>
          <div ref={thanksRef} tabIndex={-1} role='status' className='text-center outline-none'>
            <Body2 className='text-neutral-700'>
              {rated ? 'Thank you for your feedback.' : 'Did we solve your problem?'}
            </Body2>
          </div>
          {!rated && (
            <div className='flex gap-3'>
              <Button
                variant='outline'
                prefixIcon={<ThumbsUp aria-hidden />}
                onClick={handleYes}
                className='mobile:min-h-11'
              >
                Yes
              </Button>
              <Button
                variant='outline'
                prefixIcon={<ThumbsDown aria-hidden />}
                onClick={handleNo}
                className='mobile:min-h-11'
              >
                No
              </Button>
            </div>
          )}
        </section>
      )}
      <FlowActions>
        <Button onClick={onDone}>Back to help centre</Button>
      </FlowActions>
    </>
  );
}

type TComplaintField = keyof IComplaint;

const COMPLAINT_FIELDS: TComplaintField[] = ['subject', 'category', 'description'];
const COMPLAINT_ERRORS: Record<TComplaintField, string> = {
  subject: 'Enter a subject.',
  category: 'Select a category.',
  description: 'Describe what happened.',
};
const EMPTY_COMPLAINT: IComplaint = { subject: '', category: '', description: '' };

interface IComplaintFormProps extends IScreenProps {
  categories: string[];
  onSubmit: (complaint: IComplaint) => TAnswer<IComplaintResult>;
  onCancel: () => void;
  onDone: () => void;
  note?: string;
}

/** Complaint about the portal, and its reference number once it is sent. */
function ComplaintForm({
  categories,
  onSubmit,
  onCancel,
  onDone,
  note = 'Report an issue with this portal.',
  focusOnMount,
}: IComplaintFormProps) {
  const formId = useId();
  const [value, setValue] = useState(EMPTY_COMPLAINT);
  const [showErrors, setShowErrors] = useState(false);
  const [sent, setSent] = useState<IComplaintResult>();
  const { pending, error, run } = useAction();

  const missing = showErrors ? COMPLAINT_FIELDS.filter(field => !value[field].trim()) : [];
  const fieldId = (field: TComplaintField) => `${formId}-${field}`;
  const fieldProps = (field: TComplaintField) => ({
    required: true,
    status: missing.includes(field) ? ('error' as const) : ('default' as const),
    helpText: missing.includes(field) ? COMPLAINT_ERRORS[field] : undefined,
  });

  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      const { name, value: next } = event.target;
      setValue(current => ({ ...current, [name]: next }));
    },
    [],
  );
  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const first = COMPLAINT_FIELDS.find(field => !value[field].trim());
    setShowErrors(first !== undefined);
    if (first) {
      document.getElementById(fieldId(first))?.focus();
      return;
    }
    const answer = await run(() =>
      onSubmit({
        subject: value.subject.trim(),
        category: value.category,
        description: value.description.trim(),
      }),
    );
    if (answer) setSent(answer);
  };

  if (sent) {
    return (
      <>
        <FlowHeader
          focusOnMount
          tone='success'
          title='Complaint submitted'
          description={
            sent.reference
              ? `Your reference number is ${sent.reference}. Keep it to ask about your complaint.`
              : 'We have received your complaint.'
          }
        />
        <FlowActions>
          <Button onClick={onDone}>Back to help centre</Button>
        </FlowActions>
      </>
    );
  }

  return (
    <>
      <FlowHeader focusOnMount={focusOnMount} title='File a complaint' description={note} />
      {missing.length > 0 && (
        <Alert type='system' status='error' className='rounded-lg px-4'>
          <AlertContent className='flex-col gap-1'>
            <AlertTitle>Check these fields</AlertTitle>
            <ul role='list' className='flex flex-col'>
              {missing.map(field => (
                <li key={field}>
                  <Link href={`#${fieldId(field)}`} size='s' underline='always'>
                    {COMPLAINT_ERRORS[field]}
                  </Link>
                </li>
              ))}
            </ul>
          </AlertContent>
        </Alert>
      )}
      <form noValidate onSubmit={handleSubmit} className='flex flex-col gap-5'>
        <FormField label='Subject' {...fieldProps('subject')}>
          <Input
            id={fieldId('subject')}
            name='subject'
            value={value.subject}
            onChange={handleChange}
            maxLength={120}
            placeholder='Briefly describe the issue'
          />
        </FormField>
        <FormField label='Category' {...fieldProps('category')}>
          <Select
            id={fieldId('category')}
            name='category'
            value={value.category}
            onChange={handleChange}
            placeholder='Select a category'
          >
            {categories.map(category => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField label='Description' {...fieldProps('description')}>
          <Textarea
            id={fieldId('description')}
            name='description'
            value={value.description}
            onChange={handleChange}
            maxLength={DESCRIPTION_MAX}
            showCount
            placeholder='Tell us what happened, when, and what you expected'
          />
        </FormField>
        <ActionError>{error}</ActionError>
        <FlowActions>
          <Button type='submit' loading={pending}>
            Submit complaint
          </Button>
          <Button variant='outline' onClick={onCancel} disabled={pending} type='button'>
            Cancel
          </Button>
        </FlowActions>
      </form>
    </>
  );
}

interface ICentreLocatorProps extends IScreenProps {
  centres: IServiceCentre[];
  onBack: () => void;
  onSearch?: (query: string) => TAnswer<IHelpActionResult>;
}

/** Service centres as a list that can be searched, so no map is needed. */
function CentreLocator({ centres, onBack, onSearch, focusOnMount }: ICentreLocatorProps) {
  const [query, setQuery] = useState('');
  const { pending, error, run } = useAction();
  const needle = query.trim();
  const shown = onSearch
    ? centres
    : centres.filter(({ name, address }) =>
        matchesSearch(`${name} ${address}`, needle, 'contains'),
      );
  const count = `${shown.length} ${shown.length === 1 ? 'centre' : 'centres'} found`;

  const handleQuery = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => setQuery(event.target.value),
    [],
  );
  const search = (text: string) => {
    if (onSearch) void run(() => onSearch(text));
  };
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    search(needle);
  };
  const handleClear = () => {
    setQuery('');
    search('');
  };

  return (
    <>
      <BackButton onClick={onBack} />
      <FlowHeader
        focusOnMount={focusOnMount}
        title='Find your nearest service centre'
        description='Find a Common Service Centre (CSC) near you for help in person.'
      />
      <form role='search' onSubmit={handleSubmit} className='flex flex-col gap-1'>
        <div className='flex items-end gap-2'>
          <Search
            size='l'
            label='PIN code or city'
            value={query}
            onChange={handleQuery}
            onClear={handleClear}
          />
          {onSearch && (
            <Button type='submit' size='l' loading={pending}>
              Search
            </Button>
          )}
        </div>
        <ActionError>{error}</ActionError>
      </form>
      <Body2 role='status' className='text-neutral-700'>
        {pending ? 'Searching' : count}
      </Body2>
      {shown.length > 0 ? (
        <ul role='list' className='flex flex-col gap-3'>
          {shown.map(({ id, name, address, note, directionsHref }) => (
            <li key={id}>
              <Card className='gap-3 p-4'>
                <div className='flex flex-col gap-1'>
                  <SectionTitle className='text-base'>{name}</SectionTitle>
                  <Body2 className='text-neutral-700'>{address}</Body2>
                  {note && <Body2 className='text-neutral-700'>{note}</Body2>}
                </div>
                {directionsHref && (
                  <Link
                    external
                    href={directionsHref}
                    size='s'
                    prefixIcon={<MapPin aria-hidden />}
                    className='mobile:min-h-11'
                  >
                    Get directions <Label2 className='sr-only'>to {name}</Label2>
                  </Link>
                )}
              </Card>
            </li>
          ))}
        </ul>
      ) : (
        !pending && (
          <EmptyState className='py-6'>
            <EmptyStateMedia />
            <EmptyStateTitle>No centre found</EmptyStateTitle>
            <EmptyStateDescription>Check the PIN code, or try a nearby city.</EmptyStateDescription>
          </EmptyState>
        )
      )}
    </>
  );
}

/** Finds an article and the category it is in. */
function findArticle(categories: IHelpCategory[], id?: string) {
  for (const category of categories) {
    const article = category.articles.find(item => item.id === id);
    if (article) return { article, category };
  }
  return undefined;
}

/**
 * Help centre: articles, contact options, live chat, complaints and service centres. It keeps
 * the current screen in state; to give each screen its own address, render the exported screens
 * in a `FlowShell` on your routes instead.
 */
function HelpCentre({
  categories,
  channels,
  messages,
  centres,
  onSendMessage,
  onSubmitComplaint,
  defaultView = 'landing',
  defaultArticleId,
  onViewChange,
  homeHref,
  complaintCategories = DEFAULT_COMPLAINT_CATEGORIES,
  complaintNote,
  onStartChat,
  onEndChat,
  onRateChat,
  agentTyping,
  onSearchCentres,
  ...shell
}: IHelpCentreProps) {
  const [{ view, articleId, moved }, setScreen] = useState({
    view: defaultView,
    articleId: defaultArticleId,
    moved: false,
  });
  const go = (next: THelpView, id?: string) => {
    setScreen({ view: next, articleId: id, moved: true });
    onViewChange?.(next, id);
  };
  const goHome = () => go('landing');
  const goContact = () => go('contact');
  const goChat = () => go('chat');
  const goComplaint = () => go('complaint');
  const goCentres = () => go('centres');
  const openArticle = (id: string) => go('article', id);
  const handleChatStarted = () => go('chat-active');
  const handleChatEnd = () => {
    onEndChat?.();
    go('chat-ended');
  };

  const found = view === 'article' ? findArticle(categories, articleId) : undefined;
  const wide = view === 'landing' || view === 'article' || view === 'contact';
  const screen = { focusOnMount: moved };

  return (
    <FlowShell size={wide ? 'l' : 'm'} {...shell}>
      {found && (
        <HelpArticleScreen
          {...found}
          {...screen}
          homeHref={homeHref}
          onHelpHome={goHome}
          onContact={goContact}
        />
      )}
      {(view === 'landing' || (view === 'article' && !found)) && (
        <HelpLanding
          {...screen}
          categories={categories}
          onOpenArticle={openArticle}
          onContact={goContact}
        />
      )}
      {view === 'contact' && (
        <ContactOptions
          {...screen}
          channels={channels}
          onBack={goHome}
          onChat={goChat}
          onComplaint={goComplaint}
          onFindCentre={goCentres}
        />
      )}
      {view === 'chat' && (
        <LiveChatStart
          {...screen}
          channels={channels}
          onBack={goContact}
          onStarted={handleChatStarted}
          onStartChat={onStartChat}
        />
      )}
      {view === 'chat-active' && (
        <LiveChat
          {...screen}
          messages={messages}
          onSendMessage={onSendMessage}
          onEnd={handleChatEnd}
          agentTyping={agentTyping}
        />
      )}
      {view === 'chat-ended' && <LiveChatEnded {...screen} onDone={goHome} onRate={onRateChat} />}
      {view === 'complaint' && (
        <ComplaintForm
          {...screen}
          categories={complaintCategories}
          note={complaintNote}
          onSubmit={onSubmitComplaint}
          onCancel={goContact}
          onDone={goHome}
        />
      )}
      {view === 'centres' && (
        <CentreLocator
          {...screen}
          centres={centres}
          onBack={goContact}
          onSearch={onSearchCentres}
        />
      )}
    </FlowShell>
  );
}

export type {
  IChatMessage,
  IComplaint,
  IComplaintResult,
  IHelpActionResult,
  IHelpArticle,
  IHelpCategory,
  IHelpCentreProps,
  IHelpChannels,
  IServiceCentre,
  THelpView,
};
export {
  CentreLocator,
  ComplaintForm,
  ContactOptions,
  HelpArticleScreen,
  HelpCentre,
  HelpLanding,
  LiveChat,
  LiveChatEnded,
  LiveChatStart,
};
