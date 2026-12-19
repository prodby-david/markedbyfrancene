import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { Outlet, ScrollRestoration } from 'react-router';
import { usePostAuthArrival } from '../hooks/usePostAuthArrival';
import { cn } from '../lib/cn';
import { portalEntranceVariants } from '../lib/motion';

interface PortalLayoutProps {
  rootClassName: string;
  skipHref: string;
  skipLabel: string;
  mainId: string;
  mainMaxWidthClassName: string;
  mainPaddingClassName?: string;
  isCollapsed: boolean;
  navRail: ReactNode;
  utilityBar: ReactNode;
  footerNav?: ReactNode;
  overlays?: ReactNode;
}

export function PortalLayout({
  rootClassName,
  skipHref,
  skipLabel,
  mainId,
  mainMaxWidthClassName,
  mainPaddingClassName = 'px-4 pb-24 pt-6 sm:px-6 lg:px-8 lg:pb-12',
  isCollapsed,
  navRail,
  utilityBar,
  footerNav,
  overlays,
}: PortalLayoutProps) {
  usePostAuthArrival();

  return (
    <div className={rootClassName}>
      <a
        href={skipHref}
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-espresso focus:px-4 focus:py-2 focus:text-sm focus:text-cream"
      >
        {skipLabel}
      </a>

      {navRail}

      <div
        className={cn(
          'flex min-h-screen min-w-0 flex-col transition-[padding-left] duration-200 ease-out motion-reduce:transition-none',
          isCollapsed ? 'lg:pl-16' : 'lg:pl-56',
        )}
      >
        {utilityBar}

        <motion.main
          id={mainId}
          initial="hidden"
          animate="visible"
          variants={portalEntranceVariants}
          className={cn(
            'mx-auto w-full min-w-0 flex-1 scroll-pt-16',
            mainMaxWidthClassName,
            mainPaddingClassName,
          )}
        >
          <Outlet />
        </motion.main>
      </div>

      {footerNav}
      {overlays}
      <ScrollRestoration />
    </div>
  );
}
