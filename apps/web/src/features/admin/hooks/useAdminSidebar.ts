import { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import { useBodyScrollLock } from '../../../hooks/useBodyScrollLock';
import { useEscapeKey } from '../../../hooks/useEscapeKey';

export function useAdminSidebar() {
  const { pathname } = useLocation();
  const [openedMobilePath, setOpenedMobilePath] = useState<string | null>(null);
  const [openedQuickJumpPath, setOpenedQuickJumpPath] = useState<string | null>(
    null,
  );
  const [isCollapsed, setIsCollapsed] = useState(false);

  const isMobileOpen = openedMobilePath === pathname;
  const isQuickJumpOpen = openedQuickJumpPath === pathname;

  const openMobile = useCallback(() => {
    setOpenedQuickJumpPath(null);
    setOpenedMobilePath(pathname);
  }, [pathname]);

  const closeMobile = useCallback(() => {
    setOpenedMobilePath(null);
  }, []);

  const toggleMobile = useCallback(() => {
    setOpenedQuickJumpPath(null);
    setOpenedMobilePath((prev) => (prev === pathname ? null : pathname));
  }, [pathname]);

  const toggleCollapsed = useCallback(() => {
    setIsCollapsed((prev) => !prev);
  }, []);

  const openQuickJump = useCallback(() => {
    setOpenedMobilePath(null);
    setOpenedQuickJumpPath(pathname);
  }, [pathname]);

  const closeQuickJump = useCallback(() => {
    setOpenedQuickJumpPath(null);
  }, []);

  const closeAllOverlays = useCallback(() => {
    setOpenedMobilePath(null);
    setOpenedQuickJumpPath(null);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpenedMobilePath(null);
        setOpenedQuickJumpPath((prev) =>
          prev === pathname ? null : pathname,
        );
        return;
      }

      if (
        event.key === '[' &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey
      ) {
        const target = event.target as HTMLElement | null;
        const isEditable =
          target !== null &&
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
  }, [pathname]);

  useBodyScrollLock(isMobileOpen || isQuickJumpOpen);
  useEscapeKey(isMobileOpen || isQuickJumpOpen, closeAllOverlays);

  return {
    isCollapsed,
    toggleCollapsed,
    isMobileOpen,
    openMobile,
    closeMobile,
    toggleMobile,
    isQuickJumpOpen,
    openQuickJump,
    closeQuickJump,
  };
}
