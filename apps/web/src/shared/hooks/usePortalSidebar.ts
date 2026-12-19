import { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import type {
  UsePortalSidebarOptions,
  UsePortalSidebarReturn,
} from '../types/ui.types';
import { useBodyScrollLock } from './useBodyScrollLock';
import { useEscapeKey } from './useEscapeKey';

function readStoredCollapsed(storageKey: string): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  try {
    return window.localStorage.getItem(storageKey) === 'true';
  } catch {
    return false;
  }
}

function writeStoredCollapsed(storageKey: string, collapsed: boolean): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(storageKey, String(collapsed));
  } catch {
    return;
  }
}

export function usePortalSidebar({
  storageKey,
  enableCollapseShortcut = true,
}: UsePortalSidebarOptions): UsePortalSidebarReturn {
  const { pathname } = useLocation();
  const [mobileOpenPathname, setMobileOpenPathname] = useState<string | null>(
    null,
  );
  const [isCollapsed, setIsCollapsed] = useState<boolean>(() =>
    readStoredCollapsed(storageKey),
  );

  const isMobileOpen = mobileOpenPathname === pathname;

  const toggleCollapsed = useCallback(() => {
    setIsCollapsed((prev) => !prev);
  }, []);

  const openMobile = useCallback(() => {
    setMobileOpenPathname(pathname);
  }, [pathname]);

  const closeMobile = useCallback(() => {
    setMobileOpenPathname(null);
  }, []);

  const toggleMobile = useCallback(() => {
    setMobileOpenPathname((prev) => (prev === pathname ? null : pathname));
  }, [pathname]);

  useEffect(() => {
    const handlePopState = () => {
      setMobileOpenPathname(null);
    };
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function'
    ) {
      return undefined;
    }

    const desktopQuery = window.matchMedia('(min-width: 1024px)');
    const handleBreakpointChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setMobileOpenPathname(null);
      }
    };

    desktopQuery.addEventListener('change', handleBreakpointChange);
    return () => {
      desktopQuery.removeEventListener('change', handleBreakpointChange);
    };
  }, []);

  useEffect(() => {
    writeStoredCollapsed(storageKey, isCollapsed);
  }, [storageKey, isCollapsed]);

  useEffect(() => {
    if (!enableCollapseShortcut) {
      return undefined;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.key === '[' &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey
      ) {
        const target = event.target;
        const isEditable =
          target instanceof HTMLElement &&
          (target.tagName === 'INPUT' ||
            target.tagName === 'TEXTAREA' ||
            target.tagName === 'SELECT' ||
            target.isContentEditable);
        if (!isEditable) {
          event.preventDefault();
          setIsCollapsed((prev) => !prev);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [enableCollapseShortcut]);

  useBodyScrollLock(isMobileOpen);
  useEscapeKey(isMobileOpen, closeMobile);

  return {
    isCollapsed,
    toggleCollapsed,
    isMobileOpen,
    openMobile,
    closeMobile,
    toggleMobile,
  };
}
