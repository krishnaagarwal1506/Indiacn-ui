'use client';

import { useCallback, useEffect, useRef } from 'react';

/** Tells a slow request whether its step is still on the page. */
function useIsMounted() {
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  return useCallback(() => mounted.current, []);
}

export { useIsMounted };
