import { formatDateTime } from '@/shared/utils';
import { RoleBadge } from '@/shared/components/RoleBadge';
import { EmptyState } from '@/shared/components/EmptyState';
import type { SummaryReport } from '@/shared/types';

interface UsageSummaryProps {
  report: SummaryReport;
}

export function UsageSummary({ report }: UsageSummaryProps) {
  return (
    <div className="summary-stack">
      <div className="stat-grid">
        <article className="stat-card">
          <p className="stat-card__label">Total bookings</p>
          <p className="stat-card__value">{report.totals.totalBookings}</p>
        </article>
        <article className="stat-card">
          <p className="stat-card__label">Total users</p>
          <p className="stat-card__value">{report.totals.totalUsers}</p>
        </article>
        <article className="stat-card stat-card--wide">
          <p className="stat-card__label">Latest booking</p>
          {report.latestBooking ? (
            <div className="stat-card__detail">
              <strong>{report.latestBooking.userName ?? 'Unknown user'}</strong>
              <span>
                {formatDateTime(report.latestBooking.startTime)} →{' '}
                {formatDateTime(report.latestBooking.endTime)}
              </span>
            </div>
          ) : (
            <p className="muted">No bookings yet</p>
          )}
        </article>
      </div>

      <section className="panel">
        <h2>Bookings per user</h2>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {report.bookingsPerUser.map((row) => (
                <tr key={row.userId}>
                  <td>{row.name}</td>
                  <td>
                    <RoleBadge role={row.role} />
                  </td>
                  <td>{row.totalBookings}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel">
        <h2>Bookings grouped by user</h2>
        {report.bookingsGroupedByUser.every((g) => g.bookings.length === 0) ? (
          <EmptyState title="No bookings to group" />
        ) : (
          <div className="group-list">
            {report.bookingsGroupedByUser.map((group) => (
              <article key={group.userId} className="group-card">
                <header className="group-card__header">
                  <div>
                    <strong>{group.name}</strong>
                    <RoleBadge role={group.role} />
                  </div>
                  <span className="muted">{group.totalBookings} booking(s)</span>
                </header>
                {group.bookings.length === 0 ? (
                  <p className="muted">No bookings</p>
                ) : (
                  <ul className="group-card__list">
                    {group.bookings.map((booking) => (
                      <li key={booking.id}>
                        {formatDateTime(booking.startTime)} → {formatDateTime(booking.endTime)}
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
