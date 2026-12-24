import { useSyncExternalStore } from 'react';
import { toLocalISODate } from '../utils/almanac';

function subscribe(onChange: () => void): () => void {
  document.addEventListener('visibilitychange', onChange);
  window.addEventListener('focus', onChange);
  return () => {
    document.removeEventListener('visibilitychange', onChange);
    window.removeEventListener('focus', onChange);
  };
}

// The visitor's date, brought up to date when they come back to a page left
// open overnight.
export function useToday(): string {
  return useSyncExternalStore(subscribe, () => toLocalISODate(new Date()));
}
