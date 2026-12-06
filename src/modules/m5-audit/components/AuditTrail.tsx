import { Button } from '@/shared/ui/Button';
import type { AuditEventRow } from '../dashboard.types';
import { DashboardPanel, DashboardTable } from './DashboardPanel';

export function AuditTrail({ events }: { events: readonly AuditEventRow[] | null }) {
  return (
    <DashboardPanel
      id="audit-trail"
      title="Immutable audit trail"
      actions={
        <Button variant="secondary" disabled aria-label="Event type filter unavailable">
          All event types
        </Button>
      }
    >
      <DashboardTable label="Immutable audit trail">
        <thead className="bg-background text-caption text-muted uppercase [&_th]:py-2 [&_th]:font-normal">
          <tr>
            <th scope="col">Event</th>
            <th scope="col">Source</th>
            <th scope="col">Time</th>
            <th scope="col">Anchor</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border border-b border-border">
          {events?.length ? (
            events.map((event) => (
              <tr key={event.id}>
                <th scope="row" className="py-3 text-label">
                  {event.label}
                </th>
                <td className="text-muted">Unavailable</td>
                <td>
                  <time dateTime={event.recordedAt}>{event.recordedAtLabel}</time>
                </td>
                <td>
                  <span className="inline-block rounded-sm bg-tint px-2 py-1 text-caption capitalize">
                    {event.status}
                  </span>
                  <code className="mt-1 block text-caption wrap-anywhere text-muted">
                    {event.hash}
                  </code>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={4}>
                <p className="text-label">
                  {events ? 'No audit events recorded' : 'Audit trail details unavailable'}
                </p>
                <p className="mt-1 max-w-60 text-body text-muted sm:max-w-none">
                  {events
                    ? 'Recorded events will appear here.'
                    : 'This dashboard response does not include individual audit events.'}
                </p>
              </td>
            </tr>
          )}
        </tbody>
      </DashboardTable>
    </DashboardPanel>
  );
}
