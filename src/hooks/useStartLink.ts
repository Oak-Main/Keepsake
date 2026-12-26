import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

// Reads what a guide's link asked to start, once, then clears it from the
// address so that a reload or the back button doesn't open the form again.
export function useStartLink<T>(read: (hash: string) => T): T {
  const { hash, pathname } = useLocation();
  const navigate = useNavigate();
  const [started] = useState(() => read(hash));

  useEffect(() => {
    if (started && hash) navigate(pathname, { replace: true });
  }, [started, hash, pathname, navigate]);

  return started;
}
