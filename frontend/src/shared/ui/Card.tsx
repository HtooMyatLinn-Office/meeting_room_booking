import type { HTMLAttributes, ReactNode } from 'react';

export interface CardProps extends HTMLAttributes<HTMLElement> {
  title?: string;
  subtitle?: string;
  headerAction?: ReactNode;
  padding?: 'default' | 'none';
  variant?: 'default' | 'elevated' | 'subtle';
}

const variantClass = {
  default: 'ui-card--default',
  elevated: 'ui-card--elevated',
  subtle: 'ui-card--subtle',
};

export function Card({
  title,
  subtitle,
  headerAction,
  padding = 'default',
  variant = 'default',
  className = '',
  children,
  ...props
}: CardProps) {
  const hasHeader = title || subtitle || headerAction;

  return (
    <section
      className={[
        'ui-card',
        variantClass[variant],
        padding === 'none' ? 'ui-card--no-padding' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {hasHeader ? (
        <header className="ui-card__header">
          <div className="ui-card__header-text">
            {title ? <h2 className="ui-card__title">{title}</h2> : null}
            {subtitle ? <p className="ui-card__subtitle">{subtitle}</p> : null}
          </div>
          {headerAction ? <div className="ui-card__header-action">{headerAction}</div> : null}
        </header>
      ) : null}
      <div className="ui-card__body">{children}</div>
    </section>
  );
}
