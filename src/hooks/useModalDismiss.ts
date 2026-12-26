import { useEffect, useRef } from 'react';

const FOCUSABLE = 'input, textarea, select, button, [href], [tabindex]:not([tabindex="-1"])';

function focusableIn(container: HTMLElement | null): HTMLElement[] {
  return [...(container?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])]
    .filter(el => !el.matches(':disabled') && el.getClientRects().length > 0);
}

// Wires standard dialog behavior onto a modal: Escape closes it, focus moves to
// the first control inside, Tab stays inside, and closing returns focus to
// whatever opened it. Pair with an
// onClick={(e) => e.target === e.currentTarget && onClose()} on the backdrop
// element for click-outside-to-close.
export function useModalDismiss<T extends HTMLElement>(isOpen: boolean, onClose: () => void) {
  const containerRef = useRef<T>(null);
  // Kept in a ref so a new onClose on re-render doesn't pull focus back to the
  // first control while someone is using the dialog.
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const opener = document.activeElement;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
      if (e.key !== 'Tab') return;
      const controls = focusableIn(containerRef.current);
      const at = controls.indexOf(document.activeElement as HTMLElement);
      const leaving = at === -1 || at === (e.shiftKey ? 0 : controls.length - 1);
      if (!leaving) return;
      e.preventDefault();
      controls.at(e.shiftKey ? -1 : 0)?.focus();
    };
    document.addEventListener('keydown', handleKey);
    focusableIn(containerRef.current)[0]?.focus();

    return () => {
      document.removeEventListener('keydown', handleKey);
      // The opener can be gone (a deleted entry), or there was none (a link
      // from a guide opened the form).
      const target = opener instanceof HTMLElement && opener !== document.body && opener.isConnected
        ? opener
        : document.getElementById('main-content');
      target?.focus({ preventScroll: true });
    };
  }, [isOpen]);

  return containerRef;
}
