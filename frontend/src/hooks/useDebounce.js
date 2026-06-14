import { useState, useEffect } from 'react';

/**
 * Returns a debounced version of value that only updates
 * after the specified delay has elapsed without changes.
 */
export function useDebounce(value, delay = 350) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
