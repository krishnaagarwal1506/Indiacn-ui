'use client';

import { useCallback, useState } from 'react';

import type { IToken, TTokenStatus } from '@/components/blocks/service-centre-dashboard/types';

/** Who is called next: priority slips first, then in the order they were taken. */
function sortWaiting(tokens: IToken[]) {
  const waiting = tokens.filter(({ status }) => status === 'waiting');
  return [
    ...waiting.filter(({ priority }) => priority),
    ...waiting.filter(({ priority }) => !priority),
  ];
}

/**
 * The queue of one counter, kept in the page. With several counters, keep it on the server
 * instead, so that two of them cannot call the same slip.
 */
function useTokenQueue(initialTokens: IToken[]) {
  const [tokens, setTokens] = useState(initialTokens);
  const waiting = sortWaiting(tokens);
  const current = tokens.find(({ status }) => status === 'serving');

  /** Ends the current slip with a result, and calls the next one when asked. */
  const finish = useCallback((result: Extract<TTokenStatus, 'done' | 'no-show'>, call: boolean) => {
    setTokens(items => {
      const next = call ? sortWaiting(items)[0]?.id : undefined;
      return items.map(item => {
        if (item.status === 'serving') return { ...item, status: result };
        return item.id === next ? { ...item, status: 'serving' as const } : item;
      });
    });
  }, []);

  const doneCount = tokens.filter(({ status }) => status === 'done').length;

  return { waiting, current, doneCount, finish };
}

export { useTokenQueue };
