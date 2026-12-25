'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

const FOCUSABLE = 'input, select, textarea, button, [role="slider"]';

/** Moves focus to the first field marked `aria-invalid` (or `data-invalid-field`, for a slider), once errors have rendered. */
function useFocusInvalid() {
  const formRef = useRef<HTMLFormElement>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (attempt === 0) return;
    const invalid = formRef.current?.querySelector<HTMLElement>(
      '[aria-invalid="true"], [data-invalid-field]',
    );
    // A radio group is invalid as a whole; its first radio takes the focus.
    const target = invalid?.matches(FOCUSABLE)
      ? invalid
      : invalid?.querySelector<HTMLElement>(FOCUSABLE);
    target?.focus();
  }, [attempt]);

  const focusInvalid = useCallback(() => setAttempt(count => count + 1), []);

  return { formRef, focusInvalid };
}

export { useFocusInvalid };
