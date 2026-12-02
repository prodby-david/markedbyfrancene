import { Link } from 'react-router';
import type {
  PortalButtonLinkProps,
  PortalButtonProps,
} from '../../types/ui.types';
import { getPortalButtonClassName } from './portalControlStyles';

export function PortalButton({
  variant = 'secondary',
  size = 'md',
  fullWidth = false,
  className,
  type = 'button',
  children,
  ...rest
}: PortalButtonProps) {
  return (
    <button
      type={type}
      className={getPortalButtonClassName({
        variant,
        size,
        fullWidth,
        className,
      })}
      {...rest}
    >
      {children}
    </button>
  );
}

export function PortalButtonLink({
  variant = 'secondary',
  size = 'md',
  fullWidth = false,
  className,
  children,
  ...rest
}: PortalButtonLinkProps) {
  return (
    <Link
      className={getPortalButtonClassName({
        variant,
        size,
        fullWidth,
        className,
      })}
      {...rest}
    >
      {children}
    </Link>
  );
}
