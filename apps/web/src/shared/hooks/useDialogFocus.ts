import { useEffect, type RefObject } from 'react';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (element) => {
      if (
        element.hasAttribute('disabled') ||
        element.getAttribute('aria-hidden') === 'true'
      ) {
        return false;
      }
      const style = window.getComputedStyle(element);
      return style.display !== 'none' && style.visibility !== 'hidden';
    },
  );
}

function isTopmostDialog(container: HTMLElement): boolean {
  const dialogs = document.querySelectorAll<HTMLElement>('[role="dialog"]');
  if (dialogs.length === 0) {
    return true;
  }
  return dialogs[dialogs.length - 1] === container;
}

function focusInitialElement(container: HTMLElement): void {
  if (
    document.activeElement instanceof HTMLElement &&
    container.contains(document.activeElement)
  ) {
    return;
  }

  const autoFocusTarget = container.querySelector<HTMLElement>(
    '[data-autofocus], [autofocus]',
  );
  if (autoFocusTarget && !autoFocusTarget.hasAttribute('disabled')) {
    autoFocusTarget.focus();
    return;
  }

  const focusables = getFocusableElements(container);
  if (focusables.length > 0) {
    focusables[0].focus();
    return;
  }

  container.focus();
}

export function useDialogFocus(
  isOpen: boolean,
  containerRef: RefObject<HTMLElement | null>,
): void {
  useEffect(() => {
    if (!isOpen || typeof document === 'undefined') {
      return undefined;
    }

    const previousActiveElement =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    let rafId: number | null = null;

    const container = containerRef.current;
    if (container) {
      focusInitialElement(container);
    } else if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        if (containerRef.current) {
          focusInitialElement(containerRef.current);
        }
      });
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') {
        return;
      }

      const activeContainer = containerRef.current;
      if (!activeContainer || !isTopmostDialog(activeContainer)) {
        return;
      }

      const focusables = getFocusableElements(activeContainer);
      if (focusables.length === 0) {
        event.preventDefault();
        activeContainer.focus();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const activeElement = document.activeElement;

      if (!(activeElement instanceof HTMLElement) || !activeContainer.contains(activeElement)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
        return;
      }

      if (event.shiftKey && activeElement === first) {
        event.preventDefault();
        last.focus();
        return;
      }

      if (!event.shiftKey && activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      if (rafId !== null && typeof window !== 'undefined' && typeof window.cancelAnimationFrame === 'function') {
        window.cancelAnimationFrame(rafId);
      }
      document.removeEventListener('keydown', handleKeyDown);
      if (previousActiveElement && previousActiveElement.isConnected) {
        previousActiveElement.focus();
      }
    };
  }, [isOpen, containerRef]);
}
