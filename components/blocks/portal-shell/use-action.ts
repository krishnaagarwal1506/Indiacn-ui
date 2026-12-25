'use client';

import { useCallback, useRef, useState } from 'react';

const ACTION_FAILED = 'Something went wrong. Please try again.';

interface IUseActionOptions {
  /** Shown when the action throws, for example without a connection. */
  failure?: string;
  /** Error to start with, such as one from before the page loaded. */
  initialError?: string;
}

/** The message in an answer: the answer itself when it is a string, or its `error`. */
function messageOf(answer: unknown) {
  if (typeof answer === 'string') return answer || undefined;
  return (answer as { error?: string } | null | undefined)?.error || undefined;
}

/**
 * Runs one action at a time and keeps its pending state and error. An action fails when it
 * throws, or answers with a message or `{ error }`. A call while one is running is ignored.
 */
function useAction(options?: IUseActionOptions) {
  const failure = options?.failure ?? ACTION_FAILED;
  const [pendingName, setPendingName] = useState<string>();
  const [error, setError] = useState(options?.initialError);
  const busy = useRef(false);

  /** Resolves to the result, or to `null` when it failed or was ignored. */
  const run = useCallback(
    async <TResult>(action: () => TResult | Promise<TResult>, name = 'action') => {
      if (busy.current) return null;
      busy.current = true;
      setPendingName(name);
      setError(undefined);
      try {
        const result = await action();
        const message = messageOf(result);
        setError(message);
        return message ? null : { result };
      } catch {
        setError(failure);
        return null;
      } finally {
        busy.current = false;
        setPendingName(undefined);
      }
    },
    [failure],
  );
  const clearError = useCallback(() => setError(undefined), []);

  return { pending: pendingName !== undefined, pendingName, error, setError, clearError, run };
}

export { useAction };
