import { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import { usePortalSidebar } from '../../../shared/hooks/usePortalSidebar';
import type { UseAdminSidebarReturn } from '../types/adminNav.types';

const ADMIN_SIDEBAR_STORAGE_KEY = 'mbf-admin-sidebar-collapsed';

export function useAdminSidebar(): UseAdminSidebarReturn {
  const { key: locationKey } = useLocation();
  const {
    isCollapsed,
    toggleCollapsed,
    isMobileOpen,
    openMobile: openPortalMobile,
    closeMobile,
    toggleMobile: togglePortalMobile,
  } = usePortalSidebar({
    storageKey: ADMIN_SIDEBAR_STORAGE_KEY,
    enableCollapseShortcut: true,
  });

  const [quickJumpLocationKey, setQuickJumpLocationKey] = useState<
    string | null
  >(null);
  const isQuickJumpOpen = quickJumpLocationKey === locationKey;

  const openMobile = useCallback(() => {
    setQuickJumpLocationKey(null);
    openPortalMobile();
  }, [openPortalMobile]);

  const toggleMobile = useCallback(() => {
    setQuickJumpLocationKey(null);
    togglePortalMobile();
  }, [togglePortalMobile]);

  const openQuickJump = useCallback(() => {
    closeMobile();
    setQuickJumpLocationKey(locationKey);
  }, [closeMobile, locationKey]);

  const closeQuickJump = useCallback(() => {
    setQuickJumpLocationKey(null);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        closeMobile();
        setQuickJumpLocationKey((prev) =>
          prev === locationKey ? null : locationKey,
        );
      }
    };

    const handlePopState = () => {
      setQuickJumpLocationKey(null);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('popstate', handlePopState);
    };
  }, [closeMobile, locationKey]);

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
