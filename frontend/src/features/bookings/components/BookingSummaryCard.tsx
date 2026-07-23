interface BookingSummaryCardProps {
  dateLabel: string;
  startLabel: string;
  endLabel: string;
  durationLabel: string;
  status: string;
  ready: boolean;
}

export function BookingSummaryCard({
  dateLabel,
  startLabel,
  endLabel,
  durationLabel,
  status,
  ready,
}: BookingSummaryCardProps) {
  return (
    <article className={`booking-summary ${ready ? 'booking-summary--ready' : ''}`}>
      <header className="booking-summary__header">
        <h3>Booking summary</h3>
        <span className={`booking-summary__badge ${ready ? 'is-ready' : ''}`}>{status}</span>
      </header>
      <dl className="booking-summary__grid">
        <div>
          <dt>Date</dt>
          <dd>{dateLabel}</dd>
        </div>
        <div>
          <dt>Start</dt>
          <dd>{startLabel}</dd>
        </div>
        <div>
          <dt>End</dt>
          <dd>{endLabel}</dd>
        </div>
        <div>
          <dt>Duration</dt>
          <dd>{durationLabel}</dd>
        </div>
      </dl>
    </article>
  );
}
