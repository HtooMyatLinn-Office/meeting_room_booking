import { formatDateTime } from '@/shared/utils';
import { RoleBadge } from '@/shared/components/RoleBadge';
import { EmptyState } from '@/shared/components/EmptyState';
import { Card, StatCard } from '@/shared/ui';
import type { SummaryReport } from '@/shared/types';

interface UsageSummaryProps {
  report: SummaryReport;
}

export function UsageSummary({ report }: UsageSummaryProps) {
  return (
    <div className="summary-stack">
      <div className="stat-grid">
        <StatCard label="Total bookings" value={report.totals.totalBookings} accent="primary" />
        <StatCard label="Total users" value={report.totals.totalUsers} />
        <StatCard
          wide
          label="Latest booking"
          value={
            report.latestBooking
              ? (report.latestBooking.userName ?? 'Unknown user')
              : '—'
          }
          detail={
            report.latestBooking ? (
              <span>
                {formatDateTime(report.latestBooking.startTime)} →{' '}
                {formatDateTime(report.latestBooking.endTime)}
              </span>
            ) : (
              <span className="muted">No bookings yet</span>
            )
          }
        />
      </div>

      <Card title="Bookings per user">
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
      </Card>

      <Card title="Bookings grouped by user">
        {report.bookingsGroupedByUser.every((g) => g.bookings.length === 0) ? (
          <EmptyState title="No bookings to group" description="Bookings will appear here once created." />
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
      </Card>
    </div>
  );
}
