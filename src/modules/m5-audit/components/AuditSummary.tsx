import type { ReactNode } from 'react';
import type { DashboardSummary } from '../types';

interface AuditSummaryProps {
  summary: DashboardSummary | null;
  loading: boolean;
}

const formatCount = new Intl.NumberFormat('en-LK');
const numberClass =
  'text-[32px] leading-tight font-bold tracking-tight tabular-nums wrap-anywhere sm:text-[36px]';

export function AuditSummary({ summary, loading }: AuditSummaryProps) {
  const total = summary ? summary.anchoredEvents + summary.pendingAnchors : null;
  const anchoredPercent = summary && total ? (summary.anchoredEvents / total) * 100 : 0;

  return (
    <section
      id="audit-summary"
      tabIndex={-1}
      aria-labelledby="audit-summary-title"
      aria-busy={loading}
      className="scroll-mt-4 rounded-control focus-visible:outline-2 focus-visible:outline-brand"
    >
      <h2 id="audit-summary-title" className="mb-3 text-heading">
        Audit overview
      </h2>
      <ul className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        <MetricCard label="Total audit events" icon="M7 3h7l4 4v14H7zM14 3v5h4M10 12h5m-5 4h5">
          {total === null ? (
            <UnavailableMetric
              message={loading ? 'Loading event count…' : 'Event count is unavailable.'}
            />
          ) : (
            <>
              <p className={numberClass}>{formatCount.format(total)}</p>
              <p className="mt-1 text-caption text-muted">Anchored and pending events</p>
            </>
          )}
        </MetricCard>
        <MetricCard
          label="Anchoring status"
          icon="M9 15l6-6m-7 9-1 1a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0m2 6a4 4 0 0 0 6 0l4-4a4 4 0 0 0-6-6l-1 1"
        >
          {summary && total !== null ? (
            <>
              <p className={numberClass}>{formatCount.format(summary.anchoredEvents)}</p>
              <p className="mt-1 text-caption text-muted">
                anchored out of {formatCount.format(total)}
              </p>
              <progress
                className="m5-anchor-progress mt-3 block h-2 w-full overflow-hidden rounded-full"
                max={100}
                value={anchoredPercent}
                aria-label="Audit anchoring progress"
                aria-valuetext={
                  total === 0
                    ? 'No audit events to anchor'
                    : formatCount.format(summary.anchoredEvents) +
                      ' of ' +
                      formatCount.format(total) +
                      ' events anchored'
                }
              />
              <p className="mt-2 text-caption text-muted">
                <strong className="font-bold text-ink tabular-nums">
                  {formatCount.format(summary.pendingAnchors)}
                </strong>{' '}
                pending
              </p>
            </>
          ) : (
            <UnavailableMetric
              message={loading ? 'Loading anchoring counts…' : 'Anchoring counts are unavailable.'}
            />
          )}
        </MetricCard>
        <MetricCard label="Open risk flags" icon="M5 21V4m0 1c4-3 8 3 14 0v10c-6 3-10-3-14 0">
          <UnavailableMetric message="Risk flag counts are not included in this dashboard." />
        </MetricCard>
        <MetricCard
          label="Companies monitored"
          icon="M4 21h16M6 21V6l8-3v18m0-12h4v12M9 9h2m-2 4h2m-2 4h2"
        >
          <UnavailableMetric message="Company totals are not included in this dashboard." />
        </MetricCard>
      </ul>
    </section>
  );
}

function MetricCard({
  label,
  icon,
  children,
}: {
  label: string;
  icon: string;
  children: ReactNode;
}) {
  return (
    <li className="min-w-0 rounded-2xl border border-border bg-surface p-3.5 sm:p-5">
      <h3 className="mb-3 flex min-h-10 items-start gap-2 text-label text-ink sm:min-h-8">
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-tint text-brand">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-[17px]"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d={icon} />
          </svg>
        </span>
        <span className="self-center">{label}</span>
      </h3>
      {children}
    </li>
  );
}

function UnavailableMetric({ message }: { message: string }) {
  return (
    <>
      <p aria-hidden="true" className={numberClass + ' text-muted'}>
        —
      </p>
      <p className="mt-1 text-caption text-muted">{message}</p>
    </>
  );
}
