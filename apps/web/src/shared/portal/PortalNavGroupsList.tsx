import type { ReactNode } from 'react';
import { NavLink } from 'react-router';
import { cn } from '../lib/cn';

export interface PortalNavEntry<TIcon extends string = string> {
  label: string;
  shortLabel: string;
  to: string;
  icon: TIcon;
  end?: boolean;
}

export interface PortalNavGroupEntry<TIcon extends string = string> {
  key: string;
  label: string;
  items: readonly PortalNavEntry<TIcon>[];
}

interface PortalNavGroupsListProps<TIcon extends string> {
  groups: readonly PortalNavGroupEntry<TIcon>[];
  renderIcon: (icon: TIcon, className: string) => ReactNode;
  getBadgeCount?: (icon: TIcon) => number;
  isCollapsed: boolean;
  variant: 'desktop' | 'mobile';
  onItemClick?: () => void;
}

export function PortalNavGroupsList<TIcon extends string>({
  groups,
  renderIcon,
  getBadgeCount,
  isCollapsed,
  variant,
  onItemClick,
}: PortalNavGroupsListProps<TIcon>) {
  const isMobile = variant === 'mobile';
  const collapsed = !isMobile && isCollapsed;

  return (
    <>
      {groups.map((group, groupIndex) => (
        <div
          key={group.key}
          className={cn(
            !isMobile &&
              groupIndex > 0 &&
              'border-t transition-[border-color,padding-top] duration-200 ease-out motion-reduce:transition-none',
            !isMobile &&
              groupIndex > 0 &&
              (collapsed
                ? 'border-border-warm/55 pt-3'
                : 'border-transparent pt-0'),
          )}
        >
          <p
            aria-hidden={collapsed}
            className={cn(
              'overflow-hidden whitespace-nowrap text-[0.6875rem] font-medium tracking-[0.03em] text-taupe/75',
              isMobile
                ? 'px-3 pb-1.5'
                : cn(
                    'px-3 transition-[opacity,max-width,max-height,padding] duration-200 ease-out motion-reduce:transition-none',
                    collapsed
                      ? 'max-h-0 max-w-0 pb-0 opacity-0'
                      : 'max-h-6 max-w-[12rem] pb-1.5 opacity-100',
                  ),
            )}
          >
            {group.label}
          </p>
          <ul className="space-y-0.5">
            {group.items.map((item) => {
              const badgeCount = getBadgeCount ? getBadgeCount(item.icon) : 0;
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    onClick={onItemClick}
                    title={collapsed ? item.label : undefined}
                    aria-label={
                      badgeCount > 0
                        ? `${item.label} (${badgeCount} needing attention)`
                        : item.label
                    }
                    className={({ isActive }) =>
                      cn(
                        'group relative flex items-center rounded-md border text-sm transition-colors active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood',
                        isMobile
                          ? 'min-h-11 justify-between gap-3 px-3 py-2'
                          : 'min-h-9 px-3 py-1.5',
                        isActive
                          ? 'border-border-warm/45 bg-sand/75 font-semibold text-espresso'
                          : isMobile
                            ? 'border-transparent font-medium text-espresso/85 hover:bg-sand/45 hover:text-espresso'
                            : 'border-transparent font-medium text-taupe hover:bg-sand/45 hover:text-espresso',
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span
                          className={cn(
                            'inline-flex min-w-0 items-center',
                            isMobile ? 'gap-3' : 'flex-1',
                          )}
                        >
                          {renderIcon(
                            item.icon,
                            cn(
                              'shrink-0 transition-colors',
                              isMobile ? 'h-[18px] w-[18px]' : 'h-4 w-4',
                              isActive
                                ? 'text-rosewood'
                                : 'text-taupe/85 group-hover:text-espresso',
                            ),
                          )}
                          <span
                            aria-hidden={collapsed}
                            className={cn(
                              isMobile
                                ? 'truncate'
                                : cn(
                                    'overflow-hidden whitespace-nowrap transition-[opacity,max-width,margin] duration-200 ease-out motion-reduce:transition-none',
                                    collapsed
                                      ? 'ml-0 max-w-0 opacity-0'
                                      : 'ml-2.5 max-w-[9.5rem] opacity-100',
                                  ),
                            )}
                          >
                            {item.label}
                          </span>
                        </span>

                        {badgeCount > 0 &&
                          (isMobile ? (
                            <span
                              aria-hidden="true"
                              className={cn(
                                'inline-flex min-w-5 shrink-0 items-center justify-center rounded-full px-1.5 py-0.5 text-xs font-medium tabular-nums',
                                isActive
                                  ? 'bg-rosewood text-cream'
                                  : 'bg-blush-100 text-rosewood',
                              )}
                            >
                              {badgeCount}
                            </span>
                          ) : (
                            <>
                              <span
                                aria-hidden="true"
                                className={cn(
                                  'inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full text-xs font-medium tabular-nums transition-[opacity,max-width,padding,margin] duration-200 ease-out motion-reduce:transition-none',
                                  isActive
                                    ? 'bg-rosewood text-cream'
                                    : 'bg-blush-100 text-rosewood',
                                  collapsed
                                    ? 'ml-0 max-w-0 px-0 py-0 opacity-0'
                                    : 'ml-2 min-w-5 max-w-10 px-1.5 py-0.5 opacity-100',
                                )}
                              >
                                {badgeCount}
                              </span>
                              <span
                                aria-hidden="true"
                                className={cn(
                                  'pointer-events-none absolute right-1 top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-rosewood px-1 text-[10px] font-medium leading-none text-cream tabular-nums transition-opacity duration-200 ease-out motion-reduce:transition-none',
                                  collapsed ? 'opacity-100' : 'opacity-0',
                                )}
                              >
                                {badgeCount}
                              </span>
                            </>
                          ))}
                      </>
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </>
  );
}
