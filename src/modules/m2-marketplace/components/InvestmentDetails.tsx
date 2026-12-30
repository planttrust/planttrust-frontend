'use client';

import Link from 'next/link';
import { ArrowLeft, SearchX } from 'lucide-react';
import { useCallback } from 'react';
import { ApiError } from '@/shared/api/client';
import { useAuth } from '@/shared/auth/AuthProvider';
import { Button, buttonClasses } from '@/shared/ui/Button';
import { getInvestment, getListing } from '../api';
import { formatDateTime } from '../format';
import { useNotice, useResource } from '../hooks';
import { investmentErrorMessage, stateLabel } from '../investment';
import { InvestmentControls, InvestmentSummary, NoticeMessage } from './InvestmentParts';

export function InvestmentDetailsLoading() {
  return (
    <div role="status" className="mx-auto w-full max-w-4xl px-5 py-8 md:px-10">
      <span className="sr-only">Loading investment…</span>
      <div aria-hidden="true" className="h-64 animate-pulse rounded-2xl bg-tint" />
    </div>
  );
}

/** One of the investor's investments, with its escrow history. */
export function InvestmentDetails({ investmentId }: { investmentId: string }) {
  const { user } = useAuth();
  return <Details key={`${user?.id}:${investmentId}`} investmentId={investmentId} />;
}

function Details({ investmentId }: { investmentId: string }) {
  const load = useCallback(async () => {
    const investment = await getInvestment(investmentId);
    // A completed project has no public listing; the investment is still shown.
    const listing = await getListing(investment.projectId).catch(() => null);
    return { investment, listing };
  }, [investmentId]);
  const { state, reload, retry } = useResource(load);
  const [notice, setNotice] = useNotice();

  if (state.kind === 'loading') return <InvestmentDetailsLoading />;

  const notFound =
    state.kind === 'error' && state.error instanceof ApiError && state.error.status === 404;

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-5 py-8 md:px-10">
      <Link
        href="/investments"
        className="inline-flex w-fit items-center gap-2 text-label text-brand hover:underline"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Back to My investments
      </Link>

      <NoticeMessage notice={notice} />

      {notFound && (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-surface p-10 text-center">
          <SearchX size={32} className="text-muted" aria-hidden="true" />
          <h1 className="text-heading text-ink">Investment not found</h1>
          <p className="text-body text-muted">It doesn’t exist or isn’t one of yours.</p>
          <Link href="/investments" className={buttonClasses('primary')}>
            My investments
          </Link>
        </div>
      )}

      {state.kind === 'error' && !notFound && (
        <div
          role="alert"
          className="flex flex-col items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-8 text-center"
        >
          <h1 className="text-heading text-red-700">Unable to load this investment.</h1>
          <p className="text-body text-red-700">{investmentErrorMessage(state.error)}</p>
          <Button variant="secondary" onClick={retry}>
            Try again
          </Button>
        </div>
      )}

      {state.kind === 'ready' && (
        <>
          <section className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-6">
            <div>
              <h1 className="text-title text-ink">
                {state.data.listing?.title ?? 'Your investment'}
              </h1>
              {state.data.listing ? (
                <Link
                  href={`/projects/${encodeURIComponent(state.data.investment.projectId)}`}
                  className="text-label text-brand hover:underline"
                >
                  View project
                </Link>
              ) : (
                <p className="text-caption text-muted">Project details aren’t available.</p>
              )}
            </div>
            <InvestmentSummary investment={state.data.investment} />
            <dl className="grid gap-4 border-t border-border pt-4 sm:grid-cols-2">
              <div>
                <dt className="text-caption text-muted">Made on</dt>
                <dd className="text-label text-ink">
                  {formatDateTime(state.data.investment.createdAt)}
                </dd>
              </div>
              <div>
                <dt className="text-caption text-muted">Trust Index when invested</dt>
                <dd className="text-label text-ink">
                  {state.data.investment.trustIndexSnapshot === null
                    ? 'Not available'
                    : `${state.data.investment.trustIndexSnapshot} / 100`}
                </dd>
              </div>
            </dl>
            <InvestmentControls
              investment={state.data.investment}
              onNotice={setNotice}
              onChanged={reload}
            />
          </section>

          <section
            aria-labelledby="history-heading"
            className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-6"
          >
            <h2 id="history-heading" className="text-heading text-ink">
              Escrow history
            </h2>
            {state.data.investment.transitions.length === 0 ? (
              <p className="text-body text-muted">No changes since the reservation was made.</p>
            ) : (
              <ol className="flex flex-col gap-4">
                {state.data.investment.transitions.map((t) => (
                  <li key={t.id} className="border-l-2 border-border pl-4">
                    <p className="text-label text-ink">
                      {t.from && `${stateLabel[t.from]} → `}
                      {stateLabel[t.to]}
                    </p>
                    <p className="text-caption text-muted">
                      {formatDateTime(t.createdAt)} · {t.reason}
                    </p>
                    <p
                      className="font-mono text-caption break-all text-muted"
                      title={t.transitionHash}
                    >
                      Record {t.transitionHash.slice(0, 16)}…
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </>
      )}
    </main>
  );
}
