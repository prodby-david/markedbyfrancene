import { LogOut } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '../lib/cn';
import { PortalBrandMark } from '../ui/PortalBrandMark';
import { PortalSidebarDrawer } from '../ui/PortalSidebarDrawer';
import {
  PortalNavGroupsList,
  type PortalNavGroupEntry,
} from './PortalNavGroupsList';

interface PortalNavRailProps<TIcon extends string> {
  groups: readonly PortalNavGroupEntry<TIcon>[];
  renderIcon: (icon: TIcon, className: string) => ReactNode;
  getBadgeCount?: (icon: TIcon) => number;
  brandTo: string;
  brandAriaLabel: string;
  brandSubtitle: string;
  railAriaLabel: string;
  sectionsAriaLabel: string;
  mobileDialogAriaLabel: string;
  mobileCloseAriaLabel: string;
  isCollapsed: boolean;
  mobileOpen: boolean;
  isSigningOut: boolean;
  onCloseMobile: () => void;
  onSignOut: () => void;
}

export function PortalNavRail<TIcon extends string>({
  groups,
  renderIcon,
  getBadgeCount,
  brandTo,
  brandAriaLabel,
  brandSubtitle,
  railAriaLabel,
  sectionsAriaLabel,
  mobileDialogAriaLabel,
  mobileCloseAriaLabel,
  isCollapsed,
  mobileOpen,
  isSigningOut,
  onCloseMobile,
  onSignOut,
}: PortalNavRailProps<TIcon>) {
  return (
    <>
      <aside
        aria-label={railAriaLabel}
        className={cn(
          'hidden overflow-hidden transition-[width] duration-200 ease-out motion-reduce:transition-none lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:flex-col lg:border-r lg:border-border-warm/60 lg:bg-cream',
          isCollapsed ? 'lg:w-16' : 'lg:w-56',
        )}
      >
        <div className="flex h-16 shrink-0 items-center border-b border-border-warm/55 px-3.5">
          <PortalBrandMark
            to={brandTo}
            ariaLabel={brandAriaLabel}
            showText
            subtitle={brandSubtitle}
            collapsed={isCollapsed}
          />
        </div>

        <nav
          aria-label={sectionsAriaLabel}
          className="flex-1 space-y-5 overflow-x-hidden overflow-y-auto px-2.5 py-5"
        >
          <PortalNavGroupsList
            groups={groups}
            renderIcon={renderIcon}
            getBadgeCount={getBadgeCount}
            isCollapsed={isCollapsed}
            variant="desktop"
          />
        </nav>

        <div className="shrink-0 overflow-hidden border-t border-border-warm/55 p-2.5">
          <button
            type="button"
            disabled={isSigningOut}
            onClick={onSignOut}
            title={isCollapsed ? 'Sign out' : undefined}
            aria-label="Sign out"
            className="flex min-h-9 w-full cursor-pointer items-center rounded-md border border-transparent px-3 text-xs font-medium text-taupe transition-colors hover:bg-blush-100/55 hover:text-rosewood active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood disabled:cursor-not-allowed disabled:opacity-55"
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span
              aria-hidden={isCollapsed}
              className={cn(
                'overflow-hidden whitespace-nowrap transition-[opacity,max-width,margin] duration-200 ease-out motion-reduce:transition-none',
                isCollapsed
                  ? 'ml-0 max-w-0 opacity-0'
                  : 'ml-2.5 max-w-[10rem] opacity-100',
              )}
            >
              {isSigningOut ? 'Signing out…' : 'Sign out'}
            </span>
          </button>
        </div>
      </aside>

      <PortalSidebarDrawer
        isOpen={mobileOpen}
        onClose={onCloseMobile}
        brandTo={brandTo}
        brandAriaLabel={brandAriaLabel}
        brandSubtitle={brandSubtitle}
        dialogAriaLabel={mobileDialogAriaLabel}
        closeAriaLabel={mobileCloseAriaLabel}
        footer={
          <button
            type="button"
            disabled={isSigningOut}
            onClick={() => {
              onCloseMobile();
              onSignOut();
            }}
            aria-label="Sign out"
            className="inline-flex min-h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-border-warm/75 bg-cream px-4 py-2 text-sm font-medium text-taupe transition-colors hover:border-rosewood/45 hover:bg-blush-100/65 hover:text-rosewood active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood disabled:cursor-not-allowed disabled:opacity-55"
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{isSigningOut ? 'Signing out…' : 'Sign out'}</span>
          </button>
        }
      >
        <nav aria-label={sectionsAriaLabel} className="space-y-5">
          <PortalNavGroupsList
            groups={groups}
            renderIcon={renderIcon}
            getBadgeCount={getBadgeCount}
            isCollapsed={false}
            variant="mobile"
            onItemClick={onCloseMobile}
          />
        </nav>
      </PortalSidebarDrawer>
    </>
  );
}
