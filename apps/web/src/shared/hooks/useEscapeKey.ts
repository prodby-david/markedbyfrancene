import { useEffect, useRef } from 'react';

const escapeStack: Array<() => void> = [];

function handleGlobalKeyDown(event: KeyboardEvent): void {
  if (event.key !== 'Escape' || escapeStack.length === 0) {
    return;
  }
  const topHandler = escapeStack[escapeStack.length - 1];
  topHandler();
}

export function useEscapeKey(active: boolean, onEscape: () => void): void {
  const onEscapeRef = useRef(onEscape);

  useEffect(() => {
    onEscapeRef.current = onEscape;
  }, [onEscape]);

  useEffect(() => {
    if (!active) {
      return undefined;
    }

    const entry = () => {
      onEscapeRef.current();
    };

    if (escapeStack.length === 0) {
      window.addEventListener('keydown', handleGlobalKeyDown);
    }
    escapeStack.push(entry);

    return () => {
      const index = escapeStack.lastIndexOf(entry);
      if (index !== -1) {
        escapeStack.splice(index, 1);
      }
      if (escapeStack.length === 0) {
        window.removeEventListener('keydown', handleGlobalKeyDown);
      }
    };
  }, [active]);
}
