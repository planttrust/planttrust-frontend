import type { TrustIndex } from '../types';

export function CompanyRiskRanking({
  companies,
  loading,
}: {
  companies: readonly TrustIndex[] | null;
  loading: boolean;
}) {
  return (
    <section
      id="company-risk-ranking"
      aria-labelledby="company-risk-ranking-title"
      aria-busy={loading}
      className="min-w-0 rounded-2xl border border-border bg-surface p-4 sm:p-6"
    >
      <h2 id="company-risk-ranking-title" className="mb-3 text-heading">
        Company risk ranking
      </h2>
      {companies?.length ? (
        <ul className="divide-y divide-border">
          {companies.map(({ companyId, score }) => (
            <li
              key={companyId}
              className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 py-3"
            >
              <p className="min-w-0 text-label wrap-anywhere">Company ID {companyId}</p>
              <p className="text-label tabular-nums">
                <span className="sr-only">Trust Index score </span>
                {score} / 100
              </p>
            </li>
          ))}
        </ul>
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
    </section>
  );
}
