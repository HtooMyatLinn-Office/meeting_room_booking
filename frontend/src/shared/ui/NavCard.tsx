import { Link, type LinkProps } from 'react-router-dom';
import type { ReactNode } from 'react';

interface NavCardProps extends Omit<LinkProps, 'className'> {
  title: string;
  description: string;
  icon?: ReactNode;
  className?: string;
}

export function NavCard({ title, description, icon, className = '', ...props }: NavCardProps) {
  return (
    <Link className={`ui-nav-card ${className}`.trim()} {...props}>
      {icon ? <span className="ui-nav-card__icon">{icon}</span> : null}
      <div className="ui-nav-card__content">
        <h2 className="ui-nav-card__title">{title}</h2>
        <p className="ui-nav-card__description">{description}</p>
      </div>
      <span className="ui-nav-card__arrow" aria-hidden="true">
        →
      </span>
    </Link>
  );
}
