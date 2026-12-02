import { Menu, PanelLeftClose, PanelLeftOpen, Search } from 'lucide-react';
import { Link } from 'react-router';
import { portalIconButtonClassName } from '../../../components/ui/portalControlStyles';
import { brandContact } from '../../../data/brand';
import type { AdminUtilityBarProps } from '../types/adminFeature.types';

export function AdminUtilityBar({
  groupLabel,
  pageTitle,
  pendingVerificationsCount,
  isCollapsed,
  mobileOpen,
  onToggleCollapsed,
  onToggleMobile,
  onOpenQuickJump,
}: AdminUtilityBarProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-border-warm/80 bg-cream">
      <div className="mx-auto flex h-14 w-full max-w-[82rem] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onToggleCollapsed}
            aria-expanded={!isCollapsed}
            title={
              isCollapsed
                ? 'Expand artist navigation rail ([)'
                : 'Collapse artist navigation rail ([)'
            }
            aria-label={
              isCollapsed
                ? 'Expand artist navigation rail'
                : 'Collapse artist navigation rail'
            }
            className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border-warm/85 bg-cream text-taupe transition-colors hover:border-espresso/35 hover:bg-sand/55 hover:text-espresso active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood cursor-pointer lg:inline-flex"
          >
            {isCollapsed ? (
              <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
            ) : (
              <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <nav
            aria-label="Breadcrumb"
            className="hidden min-w-0 items-center gap-2 text-xs sm:text-sm lg:flex"
          >
            <Link
              to="/admin"
              className="whitespace-nowrap text-taupe transition-colors hover:text-espresso focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood"
            >
              {groupLabel}
            </Link>
            <span aria-hidden="true" className="text-border-warm">
              /
            </span>
            <span
              aria-current="page"
              className="truncate font-semibold text-espresso"
            >
              {pageTitle}
            </span>
          </nav>

          <Link
            to="/admin"
            aria-label="Marked by Francene artist desk home"
            className="flex min-w-0 items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood lg:hidden"
          >
            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-espresso font-display text-sm italic text-cream">
              MF
            </span>
            <span className="truncate font-sans text-sm font-semibold text-espresso">
              {brandContact.brandName}
            </span>
          </Link>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {pendingVerificationsCount > 0 && (
            <Link
              to="/admin/bookings"
              className="inline-flex min-h-8 items-center whitespace-nowrap rounded-full border border-blush-400/60 bg-blush-100 px-3 py-1 text-xs font-medium text-rosewood tabular-nums transition-colors hover:bg-blush-400/25 active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood"
            >
              <span className="sm:hidden">
                {pendingVerificationsCount} pending
              </span>
              <span className="hidden sm:inline">
                {pendingVerificationsCount}{' '}
                {pendingVerificationsCount === 1
                  ? 'receipt pending'
                  : 'receipts pending'}
              </span>
            </Link>
          )}

          <button
            type="button"
            onClick={onOpenQuickJump}
            aria-label="Open quick jump search"
            className="inline-flex h-10 w-10 items-center justify-center gap-2 whitespace-nowrap rounded-md border border-border-warm/85 bg-sand/30 text-xs font-medium text-espresso transition-colors hover:border-espresso/35 hover:bg-sand/60 active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood cursor-pointer sm:h-8 sm:w-auto sm:px-2.5"
          >
            <Search className="h-3.5 w-3.5 text-taupe" aria-hidden="true" />
            <span className="hidden text-taupe sm:inline">Quick jump</span>
            <kbd className="hidden rounded border border-border-warm/85 bg-cream px-1.5 py-0.5 font-sans text-xs leading-none text-taupe md:inline">
              Ctrl K
            </kbd>
          </button>

          <button
            type="button"
            onClick={onToggleMobile}
            aria-expanded={mobileOpen}
            aria-label="Open all artist desk sections"
            className={`${portalIconButtonClassName} lg:hidden`}
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
