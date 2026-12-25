import { act, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { NotificationRow } from '@/components/blocks/citizen-profile/notification-row';
import { ConsentCapture } from '@/components/blocks/consent-capture/consent-capture';
import { ConsultationBooking } from '@/components/blocks/consultation-booking/consultation-booking';
import { Declaration } from '@/components/blocks/declaration/declaration';
import { DocumentUpload } from '@/components/blocks/document-upload/document-upload';
import { GovernmentForm } from '@/components/blocks/government-form/government-form';
import { GrievanceTracker } from '@/components/blocks/grievance-tracker/grievance-tracker';
import { HelpCentre } from '@/components/blocks/help-centre/help-centre';
import { CategoryFeedback } from '@/components/blocks/inline-feedback/category-feedback';
import { DocumentVerification } from '@/components/blocks/inline-feedback/document-verification';
import { IncomeFeedback } from '@/components/blocks/inline-feedback/income-feedback';
import { MobileFeedback } from '@/components/blocks/inline-feedback/mobile-feedback';
import { InspectionSlot } from '@/components/blocks/inspection-slot/inspection-slot';
import { NotificationCentre } from '@/components/blocks/notification-centre/notification-centre';
import { OtpVerification } from '@/components/blocks/otp-verification/otp-verification';
import { toMobileDigits } from '@/components/blocks/portal-shell/mobile';
import { useAutosave } from '@/components/blocks/save-resume/use-autosave';
import { ServiceSearchResults } from '@/components/blocks/service-search/service-search-results';
import { SessionTimeout } from '@/components/blocks/session-timeout/session-timeout';
import { SignIn } from '@/components/blocks/sign-in/sign-in';
import { StatusUpdates } from '@/components/blocks/status-updates/status-updates';
import { SubmissionAcknowledgement } from '@/components/blocks/submission-acknowledgement/submission-acknowledgement';

import type { IService } from '@/components/blocks/service-search/types';

/** A promise with its `resolve` on the outside, for a slow server. */
function deferred<TValue>() {
  let resolve: (value: TValue) => void = () => {};
  const promise = new Promise<TValue>(done => (resolve = done));
  return { promise, resolve };
}
/** Clicks a button by name and lets promises settle. */
const press = (name: string | RegExp) =>
  act(async () => {
    fireEvent.click(screen.getByRole('button', { name }));
  });
/** Types into a labelled field. */
const type = (label: string | RegExp, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
/** Does nothing. */
const noop = () => {};
/** A server that accepts everything. */
const accept = async () => ({ ok: true }) as const;
/** Answers a draft that cannot be saved. */
const failToSave = () => 'No space left.';
/** Answers a lost connection. */
const goOffline = () => Promise.reject(new Error('offline'));
/** Answers a filed complaint. */
const fileComplaint = () => ({ reference: 'G' });

beforeAll(() => {
  // jsdom has no layout, so nothing ever resizes.
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe = noop;
      unobserve = noop;
      disconnect = noop;
    },
  );
});

describe('personal details', () => {
  it.each(['+91 98765 43210', '09876543210', '919876543210', '0091 98765 43210', '98765 43210'])(
    'reads %s as the same mobile number',
    text => expect(toMobileDigits(text)).toBe('9876543210'),
  );

  it('sends the OTP to the autofilled number, not to a part of it with the country code', async () => {
    const onSubmit = vi.fn();
    render(<MobileFeedback onSubmit={onSubmit} />);
    type(/Mobile number/, '+91 98765 43210');
    await press('Verify');
    expect(onSubmit).toHaveBeenCalledWith('9876543210');
  });

  it.each([
    ['2,50,000.00', 250000],
    ['₹ 1,20,000', 120000],
    ['999.99', 999],
  ])('reads an income of %s in rupees', async (text, amount) => {
    const onSubmit = vi.fn();
    render(<IncomeFeedback onSubmit={onSubmit} />);
    type(/Annual income/, text);
    await press('Continue');
    expect(onSubmit).toHaveBeenCalledWith(amount);
  });

  it('asks for the income when the slider was not touched, and takes 0 when it was', async () => {
    const onSubmit = vi.fn();
    render(
      <GovernmentForm
        fullName='Ramesh Kumar'
        states={['Kerala']}
        dashboardHref='#d'
        applicationHref='#a'
        onSubmit={onSubmit}
        initialValues={{
          mobile: '9876543210',
          email: 'r@example.com',
          aadhaar: '234123412346',
          state: 'Kerala',
          maritalStatus: 'single',
          confirmed: true,
          termsAccepted: true,
        }}
      />,
    );
    await press('Continue');
    expect(onSubmit).not.toHaveBeenCalled();
    const slider = screen.getByRole('slider');
    expect(slider).toHaveAccessibleDescription(/Set your annual income/);
    await waitFor(() => expect(slider).toHaveFocus());

    fireEvent.keyDown(slider, { key: 'Home' });
    await press('Continue');
    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ income: 0 }));
  });
});

describe('documents', () => {
  it('does not accept the certificate of another category', () => {
    const onRemove = vi.fn();
    const file = { id: 'f', name: 'caste.pdf', status: 'uploaded' as const };
    render(
      <CategoryFeedback
        categories={[
          { value: 'sc', label: 'SC', certificate: 'caste certificate' },
          { value: 'ews', label: 'EWS', certificate: 'income certificate' },
        ]}
        defaultValue='sc'
        files={[file]}
        onRemove={onRemove}
        onSubmit={noop}
      />,
    );
    type(/Social category/, 'ews');
    expect(onRemove).toHaveBeenCalledWith(file);
  });

  it('is not verified before there is a check', () => {
    render(<DocumentVerification documentName='income proof' checks={[]} />);
    expect(screen.getByText('Verifying')).toBeInTheDocument();
    expect(screen.queryByText('Verified')).not.toBeInTheDocument();
  });

  it('drops the DigiLocker error once a file is there', async () => {
    const props = {
      onUpload: noop,
      onRemove: noop,
      onContinue: noop,
      onFetch: () => 'DigiLocker is down.',
    };
    const document = { id: 'id', title: 'ID proof', required: true, digilocker: true };
    const { rerender } = render(<DocumentUpload {...props} documents={[document]} />);
    await press(/DigiLocker/);
    expect(screen.getByText('DigiLocker is down.')).toBeInTheDocument();

    const file = { name: 'id.pdf', status: 'uploaded' as const };
    rerender(<DocumentUpload {...props} documents={[{ ...document, file }]} />);
    expect(screen.queryByText('DigiLocker is down.')).not.toBeInTheDocument();
  });
});

describe('consent and declaration', () => {
  it('needs a part of a required group, and treats an empty group as one item', async () => {
    const onAllow = vi.fn();
    render(
      <ConsentCapture
        items={[
          {
            id: 'address',
            title: 'Address',
            required: true,
            subItems: [{ id: 'city', label: 'City' }],
          },
          { id: 'name', title: 'Name', required: true, subItems: [] },
          { id: 'photo', title: 'Photo' },
        ]}
        onAllow={onAllow}
        onDeny={noop}
      />,
    );
    fireEvent.click(screen.getByRole('checkbox', { name: /Photo/ }));
    await press('Allow');
    expect(onAllow).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('checkbox', { name: /City/ }));
    await press('Allow');
    expect(onAllow).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('checkbox', { name: /Name/ }));
    await press('Allow');
    expect(onAllow).toHaveBeenCalledWith(expect.arrayContaining(['photo', 'city', 'name']));
  });

  it('does not count a declaration that is still loading, or an older text, as read', () => {
    const { rerender } = render(<Declaration clauses={[]} onSubmit={noop} />);
    const box = () => screen.getByRole('checkbox');
    const region = () => screen.getByRole('region');
    fireEvent.scroll(region());
    expect(box()).toBeDisabled();

    rerender(<Declaration clauses={['First text']} onSubmit={noop} />);
    fireEvent.scroll(region());
    expect(box()).toBeEnabled();

    Object.defineProperty(region(), 'scrollHeight', { configurable: true, value: 900 });
    rerender(<Declaration clauses={['Second text']} onSubmit={noop} />);
    expect(box()).toBeDisabled();
  });
});

describe('search', () => {
  const service = (id: string, department: string) =>
    ({
      id,
      name: id,
      description: id,
      department,
      href: `#${id}`,
      fee: 0,
      applyHref: `#apply-${id}`,
      time: '7 days',
      kind: 'Service',
    }) as IService;
  const props = {
    search: { action: '/search' },
    browseHref: '#all',
    pageSize: 1,
  } as unknown as Omit<Parameters<typeof ServiceSearchResults>[0], 'query' | 'services'>;

  it('starts a new search without the old filters, and keeps the query in page links', () => {
    const { rerender } = render(
      <ServiceSearchResults
        {...props}
        query='income tax'
        services={[service('a', 'Revenue'), service('b', 'Revenue'), service('c', 'Food')]}
      />,
    );
    expect(screen.getByRole('link', { name: /page 2/i })).toHaveAttribute(
      'href',
      '?q=income+tax&page=2',
    );
    fireEvent.click(screen.getAllByRole('checkbox', { name: /Revenue/ })[0]);

    rerender(
      <ServiceSearchResults {...props} query='licence' services={[service('d', 'Transport')]} />,
    );
    expect(screen.queryByText('No services match these filters')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^d/ })).toBeInTheDocument();
  });
});

describe('slow requests', () => {
  it('saves drafts one after another and ends with the latest answers', async () => {
    const saves: { value: string; resolve: (value: void) => void }[] = [];
    const onSave = (value: string) => {
      const { promise, resolve } = deferred<void>();
      saves.push({ value, resolve });
      return promise;
    };
    const { result, rerender } = renderHook(
      ({ value }) => useAutosave({ value, onSave, delay: 1e6 }),
      { initialProps: { value: 'a' } },
    );
    rerender({ value: 'ab' });
    act(() => void result.current.save());
    rerender({ value: 'abc' });
    act(() => void result.current.save());
    rerender({ value: 'abcd' });
    act(() => void result.current.save());
    expect(saves.map(({ value }) => value)).toEqual(['ab']);

    await act(async () => saves[0].resolve());
    expect(saves.map(({ value }) => value)).toEqual(['ab', 'abcd']);
    expect(result.current.dirty).toBe(true);
    await act(async () => saves[1].resolve());
    expect(result.current).toMatchObject({ dirty: false, status: 'saved' });
  });

  it('dismisses a second notification while the first is being removed', async () => {
    const onDismiss = vi.fn(() => new Promise<void>(noop));
    const item = { group: 'Today', category: 'Update', unread: true };
    render(
      <NotificationCentre
        defaultOpen
        notifications={[
          { ...item, id: 'a', title: 'First' },
          { ...item, id: 'b', title: 'Second' },
        ]}
        onDismiss={onDismiss}
      />,
    );
    await press(/Dismiss.*First/);
    await press(/Dismiss.*First/);
    await press(/Dismiss.*Second/);
    expect(onDismiss.mock.calls).toEqual([['a'], ['b']]);
  });

  it('does not pull someone back from the password form when the OTP is sent', async () => {
    const { promise, resolve } = deferred<{ ok: true }>();
    const handleSend = () => promise;
    render(
      <SignIn
        onSendOtp={handleSend}
        onVerifyOtp={accept}
        onResendOtp={accept}
        onPasswordSignIn={accept}
        initialMobile='9876543210'
      />,
    );
    await press('Send OTP');
    await press('Sign in with password');
    await act(async () => resolve({ ok: true }));
    expect(screen.getByLabelText(/^Password/)).toBeInTheDocument();
  });

  it('does not open the chat over another screen', async () => {
    const { promise, resolve } = deferred<void>();
    const handleStart = () => promise;
    render(
      <HelpCentre
        homeHref='#home'
        categories={[]}
        centres={[]}
        channels={{ chat: { available: true, note: '9 to 6' } }}
        messages={[]}
        onSendMessage={noop}
        onSubmitComplaint={fileComplaint}
        onStartChat={handleStart}
        defaultView='chat'
      />,
    );
    await press(/Start/);
    await press('Back');
    await act(async () => resolve());
    expect(screen.queryByRole('log')).not.toBeInTheDocument();
  });
});

describe('errors that have passed', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('does not show the old OTP failure after a lockout', () => {
    render(
      <OtpVerification
        onVerify={accept}
        onResend={accept}
        initialFailure={{ ok: false, message: 'Incorrect OTP', attemptsLeft: 1 }}
        initialLockedUntil={Date.now() + 2000}
      />,
    );
    act(() => void vi.advanceTimersByTime(3000));
    expect(screen.getByText(/You can try again now/)).toBeInTheDocument();
    expect(screen.queryByText('Incorrect OTP')).not.toBeInTheDocument();
  });

  it('hides "try again" once the session has ended', async () => {
    render(
      <SessionTimeout
        deadline={Date.now() + 20_000}
        signInHref='#in'
        onStay={goOffline}
        onSignOut={noop}
      />,
    );
    await press('Stay signed in');
    expect(screen.getByText(/could not extend your session/)).toBeInTheDocument();
    act(() => void vi.advanceTimersByTime(21_000));
    expect(screen.getByRole('link', { name: 'Sign in to continue' })).toBeInTheDocument();
    expect(screen.queryByText(/could not extend your session/)).not.toBeInTheDocument();
  });

  it('hides the refresh error when the connection is back', async () => {
    const props = {
      serviceName: 'Income Certificate',
      applicationId: 'INC-1',
      steps: [],
      lastUpdated: 'now',
      onRefresh: () => ({ error: 'Still offline.' }),
    };
    const { rerender } = render(<StatusUpdates {...props} connection='offline' />);
    await press('Refresh status');
    expect(screen.getByText('Still offline.')).toBeInTheDocument();
    rerender(<StatusUpdates {...props} connection='live' />);
    expect(screen.queryByText('Still offline.')).not.toBeInTheDocument();
  });

  it('does not show a draft error on a submitted application', async () => {
    const props = { servicesHref: '#s', onRetry: noop, onSaveDraft: failToSave };
    const { rerender } = render(<SubmissionAcknowledgement {...props} status='error' />);
    await press(/Save draft/);
    expect(screen.getByText('No space left.')).toBeInTheDocument();
    rerender(<SubmissionAcknowledgement {...props} status='success' reference='INC-1' />);
    expect(screen.queryByText('No space left.')).not.toBeInTheDocument();
  });

  it('follows newer notification settings from the app', () => {
    const channel = { id: 'sms', label: 'SMS', description: 'Text', enabled: false };
    const { rerender } = render(<NotificationRow channel={channel} onChange={noop} />);
    rerender(<NotificationRow channel={{ ...channel, enabled: true }} onChange={noop} />);
    expect(screen.getByRole('switch')).toBeChecked();
  });
});

describe('slots and reasons', () => {
  const date = new Date(2026, 3, 16);
  const days = (available: number) => [{ date, slots: [{ time: '11:00', available }] }];

  it('does not let a taken slot be chosen again', async () => {
    const provider = { id: 'p', name: 'A Sharma', speciality: 'Law', office: 'Pune' };
    const props = {
      onConfirm: () => ({ error: 'This slot was just taken' }),
      today: date,
      initialStep: 'summary',
      initialProviderId: 'p',
      initialSlot: { date, time: '11:00' },
    } as unknown as Parameters<typeof ConsultationBooking>[0];
    const { rerender } = render(
      <ConsultationBooking {...props} providers={[{ ...provider, days: days(1) }]} />,
    );
    rerender(<ConsultationBooking {...props} providers={[{ ...provider, days: days(0) }]} />);
    await press('Choose different slot');
    expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled();
  });

  it('offers reasons to move an inspection or reopen a grievance without any props', () => {
    render(
      <InspectionSlot
        serviceName='Income Certificate'
        applicationId='INC-1'
        inspection={{ type: 'Visit', reason: 'To check', scheduleBy: '24 Apr', location: 'Pune' }}
        inspector={{ role: 'Revenue Inspector', office: 'Pune' }}
        days={days(1)}
        onConfirm={noop}
        onReschedule={noop}
        initialStep='reschedule'
        initialSlot={{ date, time: '11:00' }}
      />,
    );
    expect(screen.getAllByRole('option').length).toBeGreaterThan(2);
  });

  it('offers reasons to reopen a grievance without any props', () => {
    render(
      <GrievanceTracker
        {...({
          grievance: { id: 'G-1', title: 'Delay' },
          status: 'resolved',
          stages: [],
          initialView: 'reopen',
          onReopen: noop,
        } as unknown as Parameters<typeof GrievanceTracker>[0])}
      />,
    );
    expect(screen.getAllByRole('option').length).toBeGreaterThan(2);
  });
});
