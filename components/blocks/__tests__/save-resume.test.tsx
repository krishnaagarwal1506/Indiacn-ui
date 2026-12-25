import { act, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { DraftForm } from '@/components/blocks/save-resume/draft-form';
import { DraftLanding } from '@/components/blocks/save-resume/draft-landing';
import { useAutosave } from '@/components/blocks/save-resume/use-autosave';
import {
  SaveResumeAutosave,
  SaveResumeBanner,
  SaveResumeDiscard,
  SaveResumeExpiry,
  SaveResumeIncomplete,
  SaveResumeResume,
  SaveResumeUnsaved,
} from '@/components/examples/blocks/save-resume-demo';

const DRAFT = { title: 'Income certificate', step: 'Step 3 of 4', lastSaved: '10 Apr 2026' };

describe('DraftLanding', () => {
  const openDialog = async (onDiscard: () => string | undefined) => {
    render(
      <DraftLanding header={null} draft={DRAFT} resumeHref='#resume' onDiscard={onDiscard}>
        Page
      </DraftLanding>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Discard Income certificate' }));
  };

  it('removes the banner after the draft is discarded, without losing focus', async () => {
    const onDiscard = vi.fn(() => undefined);
    await openDialog(onDiscard);
    expect(onDiscard).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole('button', { name: 'Discard and start again' }));

    expect(onDiscard).toHaveBeenCalledTimes(1);
    expect(await screen.findByText('Draft discarded.')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Resume Income certificate' })).toBeNull();
    await waitFor(() => expect(screen.getByRole('main')).toHaveFocus());
  });

  it('keeps the draft and shows the message when discarding fails', async () => {
    await openDialog(() => 'Try again later.');

    await userEvent.click(screen.getByRole('button', { name: 'Discard and start again' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Try again later.');

    await userEvent.click(screen.getByRole('button', { name: 'Keep my draft' }));
    expect(screen.getByRole('link', { name: 'Resume Income certificate' })).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Discard Income certificate' })).toHaveFocus(),
    );
  });
});

describe('ResumeApplication', () => {
  it('continues from the first open step', () => {
    render(<SaveResumeResume />);

    expect(screen.getByRole('link', { name: 'Continue from step 3' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Start fresh' })).toBeInTheDocument();
  });

  it('points to the section with missing information', () => {
    render(<SaveResumeIncomplete />);

    expect(screen.getByRole('link', { name: 'Go to incomplete section' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')[1]).toHaveTextContent('Information missing');
  });
});

describe('DraftForm', () => {
  const renderForm = (props: Partial<Parameters<typeof DraftForm>[0]> = {}) => {
    const handlers = { onSaveDraft: vi.fn(), onContinue: vi.fn(), onLeave: vi.fn() };
    render(
      <DraftForm dirty header={null} title='Details' {...handlers} {...props}>
        Fields
      </DraftForm>,
    );
    return handlers;
  };

  it('leaves at once when there is nothing to save', async () => {
    const { onLeave } = renderForm({ dirty: false });
    await userEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect(onLeave).toHaveBeenCalledTimes(1);
  });

  it('asks first when there are unsaved changes, and Escape stays', async () => {
    const { onLeave } = renderForm();

    await userEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByRole('dialog', { name: 'Unsaved changes' })).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');

    expect(onLeave).not.toHaveBeenCalled();
    await waitFor(() => expect(screen.getByRole('button', { name: 'Back' })).toHaveFocus());
  });

  it('saves before it leaves, and stays when saving fails', async () => {
    const onSaveDraft = vi.fn<() => string | undefined>().mockReturnValueOnce('No connection.');
    const { onLeave } = renderForm({ onSaveDraft, defaultLeaveOpen: true });
    const save = screen.getByRole('button', { name: 'Save draft and leave' });

    await userEvent.click(save);
    expect(await screen.findByRole('alert')).toHaveTextContent('No connection.');
    expect(onLeave).not.toHaveBeenCalled();

    await userEvent.click(save);
    await waitFor(() => expect(onLeave).toHaveBeenCalledTimes(1));
  });

  it('leaves without saving', async () => {
    const { onLeave, onSaveDraft } = renderForm({ defaultLeaveOpen: true });

    await userEvent.click(screen.getByRole('button', { name: 'Leave without saving' }));

    expect(onLeave).toHaveBeenCalledTimes(1);
    expect(onSaveDraft).not.toHaveBeenCalled();
  });

  it('lets the browser warn about unsaved changes', () => {
    renderForm();
    expect(fireEvent(window, new Event('beforeunload', { cancelable: true }))).toBe(false);
  });
});

describe('useAutosave', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  const renderAutosave = (onSave: (value: string) => Promise<void>) =>
    renderHook(({ value }) => useAutosave({ value, onSave, delay: 100 }), {
      initialProps: { value: 'a' },
    });

  it('saves once, after the changes stop', async () => {
    vi.useFakeTimers();
    const onSave = vi.fn(() => Promise.resolve());
    const { result, rerender } = renderAutosave(onSave);
    await act(() => vi.advanceTimersByTimeAsync(200));
    expect(onSave).not.toHaveBeenCalled();

    rerender({ value: 'ab' });
    expect(result.current.dirty).toBe(true);
    await act(() => vi.advanceTimersByTimeAsync(50));
    rerender({ value: 'abc' });
    await act(() => vi.advanceTimersByTimeAsync(100));

    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onSave).toHaveBeenCalledWith('abc');
    expect(result.current).toMatchObject({ status: 'saved', dirty: false });
  });

  it('stays dirty after a failed save and tries again at the next change', async () => {
    vi.useFakeTimers();
    const onSave = vi
      .fn<() => Promise<void>>()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValue();
    const { result, rerender } = renderAutosave(onSave);

    rerender({ value: 'ab' });
    await act(() => vi.advanceTimersByTimeAsync(1000));
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(result.current).toMatchObject({ status: 'error', dirty: true });

    rerender({ value: 'abc' });
    await act(() => vi.advanceTimersByTimeAsync(100));
    expect(result.current).toMatchObject({ status: 'saved', dirty: false });
  });
});

describe('Save and resume screens', () => {
  it.each([
    ['banner', SaveResumeBanner],
    ['resume', SaveResumeResume],
    ['incomplete', SaveResumeIncomplete],
    ['autosave', SaveResumeAutosave],
    ['expiry', SaveResumeExpiry],
    ['unsaved', SaveResumeUnsaved],
    ['discard', SaveResumeDiscard],
  ])('%s has no axe violations', async (_name, Screen) => {
    render(<Screen />);
    // The page behind an open dialog is hidden, so check the dialog then.
    const target = document.querySelector('[role=dialog]') ?? document.querySelector('main')!;
    expect(await axe(target)).toHaveNoViolations();
  });
});
