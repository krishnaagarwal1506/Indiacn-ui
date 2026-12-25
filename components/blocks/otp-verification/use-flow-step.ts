'use client';

import { useCallback, useState } from 'react';

/**
 * The step a flow is on. `moved` is false until the first change, so the page does not take
 * focus when it loads but each later step does.
 */
function useFlowStep<TStep extends string>(initialStep: TStep) {
  const [{ step, moved }, setState] = useState({ step: initialStep, moved: false });
  const goTo = useCallback((next: TStep) => setState({ step: next, moved: true }), []);
  return { step, moved, goTo };
}

export { useFlowStep };
