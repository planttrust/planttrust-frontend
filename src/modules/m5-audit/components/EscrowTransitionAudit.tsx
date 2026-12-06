import type { EscrowTransitionRow } from '../dashboard.types';
import { DashboardPanel } from './DashboardPanel';

export function EscrowTransitionAudit({
  transitions,
}: {
  transitions: readonly EscrowTransitionRow[] | null;
}) {
  return (
    <DashboardPanel id="escrow-transition-audit" title="Escrow transition audit">
      {transitions?.length ? (
        <ul className="grid gap-3">
          {transitions.map((transition) => (
            <li
              key={transition.id}
              className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-y border-border py-3"
            >
              <div className="min-w-0">
                <p className="text-label wrap-anywhere text-brand">{transition.escrowReference}</p>
                <p className="wrap-anywhere">
                  {transition.previousStatus} → {transition.nextStatus}
                </p>
              </div>
              <time dateTime={transition.recordedAt} className="text-caption text-muted">
                {transition.recordedAtLabel}
              </time>
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-control border border-border bg-background px-4 py-3">
          <p className="text-label">
            {transitions
              ? 'No escrow transitions recorded'
              : 'Escrow transition details unavailable'}
          </p>
          <p className="mt-1 text-body text-muted">
            {transitions
              ? 'Recorded transitions will appear here.'
              : 'This dashboard response does not include individual escrow transitions.'}
          </p>
        </div>
      )}
    </DashboardPanel>
  );
}
