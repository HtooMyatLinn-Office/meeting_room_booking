import type { ReactNode } from 'react';

interface StatCardProps {
  label: string;
  value: ReactNode;
  detail?: ReactNode;
  wide?: boolean;
  accent?: 'default' | 'primary' | 'success';
}

const accentClass = {
  default: '',
  primary: 'ui-stat-card--primary',
  success: 'ui-stat-card--success',
};

export function StatCard({ label, value, detail, wide = false, accent = 'default' }: StatCardProps) {
  return (
    <article className={`ui-stat-card ${wide ? 'ui-stat-card--wide' : ''} ${accentClass[accent]}`}>
      <p className="ui-stat-card__label">{label}</p>
      <p className="ui-stat-card__value">{value}</p>
      {detail ? <div className="ui-stat-card__detail">{detail}</div> : null}
    </article>
  );
}
