'use client';

import { useState } from 'react';

import { CentreLocator } from '@/components/blocks/help-centre/centre-locator';
import { ComplaintForm } from '@/components/blocks/help-centre/complaint-form';
import { ContactOptions } from '@/components/blocks/help-centre/contact-options';
import { HelpArticleScreen } from '@/components/blocks/help-centre/help-article';
import { HelpLanding } from '@/components/blocks/help-centre/help-landing';
import { LiveChat } from '@/components/blocks/help-centre/live-chat';
import { LiveChatEnded } from '@/components/blocks/help-centre/live-chat-ended';
import { LiveChatStart } from '@/components/blocks/help-centre/live-chat-start';
import { FlowShell, type IFlowShellProps } from '@/components/blocks/portal-shell/flow-shell';

import type {
  IChatMessage,
  IComplaint,
  IComplaintResult,
  IHelpActionResult,
  IHelpCategory,
  IHelpChannels,
  IServiceCentre,
  TAnswer,
} from '@/components/blocks/help-centre/types';

type THelpView =
  | 'landing'
  | 'article'
  | 'contact'
  | 'chat'
  | 'chat-active'
  | 'chat-ended'
  | 'complaint'
  | 'centres';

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

export type { IHelpCentreProps, THelpView };
export { HelpCentre };
