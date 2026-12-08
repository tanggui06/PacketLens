import { useEffect, type RefObject } from 'react';
import { isTopDialog, registerDialog } from './dialogStack';

interface DialogA11yOptions {
  open: boolean;
  onClose: () => void;
  containerRef: RefObject<HTMLElement | null>;
  trapFocus?: boolean;
  lockScroll?: boolean;
}

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

function focusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (element) =>
      !element.hasAttribute('disabled') && element.getAttribute('aria-hidden') !== 'true',
  );
}

export function useDialogA11y({
  open,
  onClose,
  containerRef,
  trapFocus = false,
  lockScroll = false,
}: DialogA11yOptions): void {
  useEffect(() => {
    if (!open) return;
    const container = containerRef.current;
    if (!container) return;

    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    const unregister = registerDialog(container);

    if (lockScroll) {
      document.body.style.overflow = 'hidden';
    }

    focusableElements(container)[0]?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isTopDialog(container)) return;

      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (!trapFocus || event.key !== 'Tab') {
        return;
      }

      const items = focusableElements(container);
      if (items.length === 0) return;

      const first = items[0]!;
      const last = items[items.length - 1]!;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      unregister();
      if (lockScroll) {
        document.body.style.overflow = previousOverflow;
      }
      if (previouslyFocused?.isConnected) {
        previouslyFocused.focus();
      }
    };
  }, [open, onClose, containerRef, trapFocus, lockScroll]);
}
