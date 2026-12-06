import type { TrustIndex } from '../types';
import { DashboardPanel } from './DashboardPanel';

export function CompanyRiskRanking({
  companies,
  loading,
}: {
  companies: readonly TrustIndex[] | null;
  loading: boolean;
}) {
  return (
    <DashboardPanel id="company-risk-ranking" title="Company risk ranking">
      {companies?.length ? (
        <>
          <ul className="divide-y divide-border border-b border-border">
            {companies.map(({ companyId, score }) => (
              <li
                key={companyId}
                className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 py-3"
              >
                <div className="min-w-0">
                  <p className="text-label wrap-anywhere">Company ID {companyId}</p>
                  <p className="text-caption text-muted">Company name and location unavailable</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-label tabular-nums">
                    <span className="sr-only">Trust Index score </span>
                    {score} / 100
                  </p>
                  <span className="rounded-sm bg-tint px-2 py-1 text-caption text-muted">
                    Evidence status unavailable
                  </span>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-4 rounded-control bg-tint px-3 py-2 text-caption text-muted">
            Review priority unavailable.
          </p>
        </>
      ) : (
        <div className="rounded-control border border-border bg-background px-4 py-3">
          <p className="text-label">
            {loading
              ? 'Loading company scores…'
              : companies
                ? 'No company scores yet'
                : 'Company scores unavailable'}
          </p>
          {!loading && (
            <p className="mt-1 text-body text-muted">
              {companies
                ? 'Rankings will appear when the dashboard has Trust Index scores.'
                : 'Company rankings could not be loaded with the dashboard.'}
            </p>
          )}
        </div>
      )}
    </DashboardPanel>
  );
}
