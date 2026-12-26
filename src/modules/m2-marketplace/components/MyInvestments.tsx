'use client';

import Link from 'next/link';
import { Wallet } from 'lucide-react';
import { useAuth } from '@/shared/auth/AuthProvider';
import { Button, buttonClasses } from '@/shared/ui/Button';
import { listListings, listMyInvestments } from '../api';
import { formatDateTime, formatLkr } from '../format';
import { useNotice, useResource } from '../hooks';
import { investmentErrorMessage } from '../investment';
import { InvestmentControls, InvestmentSummary, NoticeMessage } from './InvestmentParts';

/** Titles only add to the list, so the investments still show if projects can't be loaded. */
async function loadMine() {
  const [investments, listings] = await Promise.all([
    listMyInvestments(),
    listListings().catch(() => null),
  ]);
  return { investments, listings };
}

export function MyInvestments() {
  const { user } = useAuth();
  // Keyed by account, so one investor never sees what was loaded for another.
  return <InvestmentList key={user?.id} />;
}

function InvestmentList() {
  const { state, reload, retry } = useResource(loadMine);
  const [notice, setNotice] = useNotice();

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-5 py-8 md:px-10">
      <div>
        <h1 className="text-title text-ink">My investments</h1>
        <p className="text-muted">Your reservations and what is held in escrow.</p>
      </div>

      <NoticeMessage notice={notice} />

      {state.kind === 'loading' && (
        <div role="status" className="flex flex-col gap-3">
          <span className="sr-only">Loading your investments…</span>
          <div aria-hidden="true" className="h-32 animate-pulse rounded-2xl bg-tint" />
          <div aria-hidden="true" className="h-32 animate-pulse rounded-2xl bg-tint" />
        </div>
      )}

      {state.kind === 'error' && (
        <div
          role="alert"
          className="flex flex-col items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-8 text-center"
        >
          <h2 className="text-heading text-red-700">Unable to load your investments.</h2>
          <p className="text-body text-red-700">{investmentErrorMessage(state.error)}</p>
          <Button variant="secondary" onClick={retry}>
            Try again
          </Button>
        </div>
      )}

      {state.kind === 'ready' && state.data.investments.length === 0 && (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-surface p-10 text-center">
          <Wallet size={32} className="text-muted" aria-hidden="true" />
          <h2 className="text-heading text-ink">No investments yet</h2>
          <p className="text-body text-muted">Find a project and make your first investment.</p>
          <Link href="/projects" className={buttonClasses('primary')}>
            Explore projects
          </Link>
        </div>
      )}

      {state.kind === 'ready' && state.data.investments.length > 0 && (
        <ul aria-label="Your investments" className="flex flex-col gap-4">
          {state.data.investments.map((investment) => {
            const listing = state.data.listings?.find((l) => l.projectId === investment.projectId);
            const title =
              listing?.title ??
              (state.data.listings ? 'Project no longer listed' : 'Project details unavailable');

            return (
              <li
                key={investment.id}
                className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-5"
              >
                <div>
                  <h2 className="text-heading text-ink">{title}</h2>
                  {listing && (
                    <p className="text-caption text-muted">
                      {listing.crop} · {listing.location}, {listing.district}
                    </p>
                  )}
                </div>
                <InvestmentSummary investment={investment} />
                <p className="text-caption text-muted">
                  Made on {formatDateTime(investment.createdAt)}
                </p>
                <InvestmentControls
                  investment={investment}
                  onNotice={setNotice}
                  onChanged={reload}
                />
                <Link
                  href={`/investments/${encodeURIComponent(investment.id)}`}
                  className="w-fit text-label text-brand hover:underline"
                  aria-label={`View details of your ${formatLkr(investment.amount)} investment in ${title}, made on ${formatDateTime(investment.createdAt)}`}
                >
                  View details
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
