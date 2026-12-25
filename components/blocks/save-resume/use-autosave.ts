'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import type { TDraftStatus } from '@/components/ui/draft-status';

/*
 * UX4G 3.4 Save and Resume: a banner that offers a saved draft, a page that shows how far it
 * got, and a form that saves itself, warns before the draft expires and guards unsaved changes.
 */

const TIME_FORMAT = new Intl.DateTimeFormat('en-IN', {
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
});

interface IUseAutosaveOptions<TValue> {
  /** The answers. Pass a new object when they change. */
  value: TValue;
  /** Saves the draft. Reject the promise if it failed. */
  onSave: (value: TValue) => void | Promise<void>;
  /** How long to wait after the last change, in milliseconds. */
  delay?: number;
  /** When the draft was last saved, already formatted, to show before the first change. */
  initialTime?: string;
}

interface IAutosave {
  /** For `DraftStatus`. Unset until something was saved. */
  status?: TDraftStatus;
  /** When it was last saved, such as "3:14 pm". */
  time?: string;
}

/**
 * Saves the answers a moment after they stop changing. Returns the state for `DraftForm`, and
 * `save` to save at once. A failed save is tried again at the next change.
 */
function useAutosave<TValue>({
  value,
  onSave,
  delay = 1500,
  initialTime,
}: IUseAutosaveOptions<TValue>) {
  const [draft, setDraft] = useState<IAutosave>(() =>
    initialTime ? { status: 'saved', time: initialTime } : {},
  );
  const [savedValue, setSavedValue] = useState(value);
  const latest = useRef({ value, onSave });
  const running = useRef<Promise<boolean>>(undefined);
  const waiting = useRef<Promise<boolean>>(undefined);
  const dirty = !Object.is(value, savedValue);

  useEffect(() => {
    latest.current = { value, onSave };
  });

  // One save at a time, so an older draft cannot arrive after a newer one.
  const save = useCallback(() => {
    const start = async () => {
      const { value: next, onSave: send } = latest.current;
      setDraft(current => ({ ...current, status: 'saving' }));

      let saved = true;
      try {
        await send(next);
      } catch {
        saved = false;
      }

      running.current = undefined;
      if (saved) setSavedValue(() => next);
      setDraft(current =>
        saved
          ? { status: 'saved', time: TIME_FORMAT.format(new Date()) }
          : { ...current, status: 'error' },
      );
      return saved;
    };
    const begin = () => {
      running.current = start();
      return running.current;
    };

    if (!running.current) return begin();
    // Whoever asks while a save runs shares the next one, which takes the latest answers.
    waiting.current ??= running.current.then(() => {
      waiting.current = undefined;
      return begin();
    });
    return waiting.current;
  }, []);

  useEffect(() => {
    if (!dirty) return;
    const timer = setTimeout(() => void save(), delay);
    return () => clearTimeout(timer);
  }, [dirty, delay, save, value]);

  return { ...draft, dirty, save };
}

export { useAutosave };
