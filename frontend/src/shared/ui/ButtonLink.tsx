import { Link, type LinkProps } from 'react-router-dom';
import type { ReactNode } from 'react';
import type { ButtonSize, ButtonVariant } from './Button';

export interface ButtonLinkProps extends Omit<LinkProps, 'className'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  icon?: ReactNode;
  iconPosition?: 'start' | 'end';
  className?: string;
  children?: ReactNode;
}

const variantClass: Record<ButtonVariant, string> = {
  primary: 'ui-button--primary',
  secondary: 'ui-button--secondary',
  danger: 'ui-button--danger',
  ghost: 'ui-button--ghost',
};

const sizeClass: Record<ButtonSize, string> = {
  sm: 'ui-button--sm',
  md: 'ui-button--md',
  lg: 'ui-button--lg',
};

export function ButtonLink({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  icon,
  iconPosition = 'start',
  className = '',
  children,
  ...props
}: ButtonLinkProps) {
  const classes = [
    'ui-button',
    variantClass[variant],
    sizeClass[size],
    fullWidth ? 'ui-button--full' : '',
    icon ? 'ui-button--with-icon' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Link className={classes} {...props}>
      {icon && iconPosition === 'start' ? (
        <span className="ui-button__icon">{icon}</span>
      ) : null}
      {children ? <span className="ui-button__label">{children}</span> : null}
      {icon && iconPosition === 'end' ? (
        <span className="ui-button__icon">{icon}</span>
      ) : null}
    </Link>
  );
}
