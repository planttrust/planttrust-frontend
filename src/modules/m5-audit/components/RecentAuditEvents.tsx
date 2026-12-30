import type { AuditEvent } from '../types';
import { TransactionLink } from './TransactionLink';

const date = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' });

export function RecentAuditEvents({
  events,
  loading,
}: {
  events: AuditEvent[] | null;
  loading: boolean;
}) {
  return (
    <section aria-labelledby="recent-audits-title" aria-busy={loading}>
      <h2 id="recent-audits-title" className="mb-3 text-heading">
        Recent audit events
      </h2>
      {events?.length ? (
        <ul className="divide-y divide-border rounded-2xl border border-border bg-surface">
          {events.map((event) => (
            <li key={event.hash} className="grid gap-1 px-4 py-3 text-body">
              <p className="font-semibold">
                {event.type.replaceAll('_', ' ').toLowerCase()}
                <span className="ml-2 text-caption text-muted">
                  {event.status === 'anchored' ? 'Anchored' : 'Pending'}
                </span>
              </p>
              <time className="text-caption text-muted" dateTime={event.createdAt}>
                {date.format(new Date(event.createdAt))}
              </time>
              {event.status === 'anchored' && event.txHash && (
                <TransactionLink hash={event.txHash} />
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-body text-muted">
          {loading
            ? 'Loading recent audit events…'
            : events
              ? 'No audit events yet.'
              : 'Recent audit events are unavailable.'}
        </p>
      )}
    </section>
  );
}
