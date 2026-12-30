'use client';

import Link from 'next/link';
import { useAuth } from '@/shared/auth/AuthProvider';
import { Button, buttonClasses } from '@/shared/ui/Button';
import { useRegulatorDashboard } from '../useRegulatorDashboard';
import { AuditSummary } from './AuditSummary';
import { CompanyRiskRanking } from './CompanyRiskRanking';
import { RecentAuditEvents } from './RecentAuditEvents';
import './regulator-layout.css';

export function RegulatorHome() {
  const { user } = useAuth();

  return <RegulatorDashboard key={user?.id} />;
}

function RegulatorDashboard() {
  const { state, retryAt, load } = useRegulatorDashboard();
  const failure = state.status === 'error' ? state.failure : null;

  if (failure?.kind === 'session' || failure?.kind === 'access') {
    const sessionExpired = failure.kind === 'session';
    return (
      <main className="mx-auto w-full max-w-3xl px-6 py-16">
        <h1 className="text-title">{sessionExpired ? 'Session expired' : 'Access denied'}</h1>
        <p className="mt-2 text-muted" role="alert">
          {failure.message}
        </p>
        {sessionExpired && (
          <Link href="/login" className={buttonClasses('primary') + ' mt-4'}>
            Go to sign in
          </Link>
        )}
      </main>
    );
  }

  const summary = state.status === 'success' ? state.summary : null;
  const loading = state.status === 'loading';

  return (
    <main
      id="dashboard-content"
      className="mx-auto w-full max-w-6xl px-4 pt-6 pb-10 sm:px-6 sm:pt-8 lg:px-8"
    >
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-title">Trust &amp; audit overview</h1>
          <p className="mt-1 text-body text-muted">Monitor audit anchoring and company scores.</p>
        </div>
        <Button
          variant="secondary"
          disabled={loading || retryAt !== undefined}
          onClick={() => void load(state.status === 'success')}
          aria-describedby={failure ? 'm5-dashboard-error' : undefined}
        >
          {failure ? 'Retry' : loading ? 'Loading dashboard…' : 'Refresh dashboard'}
        </Button>
      </div>
      <p role="status" className="sr-only">
        {loading
          ? 'Loading audit dashboard.'
          : state.status === 'success' && state.refreshed
            ? 'Audit dashboard updated.'
            : ''}
      </p>
      <div className="grid gap-5 sm:gap-6">
        {failure && (
          <p
            id="m5-dashboard-error"
            role="alert"
            className="rounded-control border border-border bg-surface px-4 py-3"
          >
            {failure.message}
            {retryAt !== undefined && (
              <> Retry is available at {new Date(retryAt).toLocaleString()}.</>
            )}
          </p>
        )}
        <AuditSummary summary={summary} loading={loading} />
        <RecentAuditEvents
          events={state.status === 'success' ? state.events : null}
          loading={loading}
        />
        <CompanyRiskRanking companies={summary?.companies ?? null} loading={loading} />
      </div>
    </main>
  );
}
