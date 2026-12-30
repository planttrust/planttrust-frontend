'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  BadgeCheck,
  Clock,
  Gauge,
  Leaf,
  Link2,
  MapPin,
  SearchX,
  ShieldCheck,
  Sprout,
  Target,
  TrendingUp,
} from 'lucide-react';
import { ApiError } from '@/shared/api/client';
import { Button, buttonClasses } from '@/shared/ui/Button';
import { getListing } from '../api';
import { formatLkr, fundingProgress, statusLabel } from '../format';
import type { Listing } from '../types';
import { InvestmentPanel } from './InvestmentPanel';

type State =
  | { kind: 'loading' }
  | { kind: 'ready'; listing: Listing }
  | { kind: 'not-found' }
  | { kind: 'error'; message: string };

const certificateLabel: Record<Listing['certificateStatus'], string> = {
  active: 'Active',
  revoked: 'Revoked',
  none: 'No certificate yet',
};

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand';

function BackLink() {
  return (
    <Link
      href="/projects"
      className={`inline-flex items-center gap-2 rounded-control text-label text-brand hover:underline ${focusRing}`}
    >
      <ArrowLeft size={16} aria-hidden="true" />
      Back to Explore projects
    </Link>
  );
}

function PageShell({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-6 px-5 py-8 md:px-10">
      <BackLink />
      {children}
    </main>
  );
}

/** Placeholder shown while the project loads (also the Suspense fallback of the page). */
export function ProjectOverviewLoading() {
  return (
    <PageShell>
      <div role="status" aria-live="polite" className="flex flex-col gap-6">
        <span className="sr-only">Loading project…</span>
        <div aria-hidden="true" className="h-64 animate-pulse rounded-3xl bg-tint md:h-80" />
        <div aria-hidden="true" className="h-8 w-2/3 animate-pulse rounded-control bg-tint" />
        <div aria-hidden="true" className="grid gap-6 lg:grid-cols-[2fr_1fr]">
          <div className="h-56 animate-pulse rounded-2xl bg-tint" />
          <div className="h-56 animate-pulse rounded-2xl bg-tint" />
        </div>
      </div>
    </PageShell>
  );
}

function Fact({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="flex items-center gap-1.5 text-caption text-muted">
        {icon}
        {label}
      </dt>
      <dd className="text-label text-ink">{children}</dd>
    </div>
  );
}

function NotYetAvailable() {
  return <span className="font-normal text-muted">Not available yet</span>;
}

function Overview({
  listing,
  onFundingChanged,
}: {
  listing: Listing;
  onFundingChanged: () => void;
}) {
  const progress = fundingProgress(listing);

  return (
    <article className="flex flex-col gap-6">
      <div className="relative flex h-64 items-center justify-center overflow-hidden rounded-3xl bg-gradient-to-br from-tint to-brand/40 md:h-80">
        {listing.photo ? (
          // Photos come from the backend at any address, so a plain <img> (no next/image domains).
          // eslint-disable-next-line @next/next/no-img-element
          <img src={listing.photo} alt={listing.title} className="h-full w-full object-cover" />
        ) : (
          <Leaf size={64} className="text-brand/60" aria-hidden="true" />
        )}

        <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-caption font-bold text-brand">
          {statusLabel[listing.status]}
        </span>
      </div>

      <header className="flex flex-col gap-3">
        <p className="flex items-center gap-2 text-caption text-muted">
          <MapPin size={14} aria-hidden="true" />
          {listing.location}, {listing.district}
        </p>
        <h1 className="text-title text-ink">{listing.title}</h1>
        <span className="inline-flex w-fit items-center gap-1.5 rounded-lg bg-tint px-3 py-1 text-caption font-bold text-brand">
          <Sprout size={14} aria-hidden="true" />
          {listing.crop}
        </span>
      </header>

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <section
          aria-labelledby="funding-heading"
          className="flex flex-col gap-5 rounded-2xl border border-border bg-surface p-6"
        >
          <h2 id="funding-heading" className="text-heading text-ink">
            Funding
          </h2>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-body">
              <span className="text-muted">Funding progress</span>
              <span className="font-bold text-ink">{progress.toFixed(0)}%</span>
            </div>
            <div
              role="progressbar"
              aria-label="Funding progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(progress)}
              className="h-2.5 overflow-hidden rounded-full bg-tint"
            >
              <div className="h-full rounded-full bg-brand" style={{ width: `${progress}%` }} />
            </div>
            <div className="flex flex-wrap justify-between gap-2 text-caption text-muted">
              <span>{formatLkr(listing.fundedAmount)} raised</span>
              <span>Goal: {formatLkr(listing.fundingGoal)}</span>
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-5 border-t border-border pt-5 sm:grid-cols-3">
            <Fact icon={<TrendingUp size={14} aria-hidden="true" />} label="Expected return">
              <span className="text-brand">{listing.expectedReturn}%</span>
            </Fact>
            <Fact icon={<Clock size={14} aria-hidden="true" />} label="Duration">
              {listing.duration} months
            </Fact>
            <Fact icon={<Target size={14} aria-hidden="true" />} label="Funding goal">
              {formatLkr(listing.fundingGoal)}
            </Fact>
          </dl>

          <InvestmentPanel listing={listing} onFundingChanged={onFundingChanged} />
        </section>

        <section
          aria-labelledby="trust-heading"
          className="flex flex-col gap-5 rounded-2xl border border-border bg-surface p-6"
        >
          <h2 id="trust-heading" className="text-heading text-ink">
            Trust &amp; verification
          </h2>

          <dl className="flex flex-col gap-4">
            <Fact icon={<ShieldCheck size={14} aria-hidden="true" />} label="Trust Index">
              {listing.trustIndex === null ? <NotYetAvailable /> : `${listing.trustIndex} / 100`}
            </Fact>
            <Fact icon={<Gauge size={14} aria-hidden="true" />} label="Risk rank">
              {listing.riskRank === null ? <NotYetAvailable /> : `#${listing.riskRank}`}
            </Fact>
            <Fact icon={<BadgeCheck size={14} aria-hidden="true" />} label="Company certificate">
              <span
                className={
                  listing.certificateStatus === 'revoked'
                    ? 'text-red-700'
                    : listing.certificateStatus === 'none'
                      ? 'font-normal text-muted'
                      : undefined
                }
              >
                {certificateLabel[listing.certificateStatus]}
              </span>
            </Fact>
            <Fact icon={<Link2 size={14} aria-hidden="true" />} label="On-chain record">
              {listing.anchorId === null ? (
                <span className="font-normal text-muted">Not recorded yet</span>
              ) : (
                <span className="break-all font-normal">{listing.anchorId}</span>
              )}
            </Fact>
          </dl>
        </section>
      </div>
    </article>
  );
}

/** Project overview for /projects/[projectId]. Loads the public listing from the backend. */
export function ProjectOverview({ projectId }: { projectId: string }) {
  const [state, setState] = useState<State>({ kind: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;

    getListing(projectId)
      .then((listing) => {
        if (active) setState({ kind: 'ready', listing });
      })
      .catch((err: unknown) => {
        if (!active) return;
        if (err instanceof ApiError && err.status === 404) {
          setState({ kind: 'not-found' });
        } else {
          setState({
            kind: 'error',
            message: err instanceof ApiError ? err.message : 'Something went wrong.',
          });
        }
      });

    return () => {
      active = false;
    };
  }, [projectId, attempt]);

  function retry() {
    setState({ kind: 'loading' });
    setAttempt((n) => n + 1);
  }

  /** After an investment changes. If this fails, the figures already on screen stay. */
  function refreshListing() {
    getListing(projectId).then(
      (listing) => setState({ kind: 'ready', listing }),
      () => {},
    );
  }

  if (state.kind === 'loading') return <ProjectOverviewLoading />;

  return (
    <PageShell>
      {state.kind === 'ready' && (
        <Overview listing={state.listing} onFundingChanged={refreshListing} />
      )}

      {state.kind === 'not-found' && (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-surface p-10 text-center">
          <SearchX size={32} className="text-muted" aria-hidden="true" />
          <h1 className="text-heading text-ink">Project not found</h1>
          <p className="max-w-md text-body text-muted">
            This project doesn&apos;t exist or is no longer open to the public.
          </p>
          <Link href="/projects" className={`${buttonClasses('primary')} mt-2`}>
            Explore projects
          </Link>
        </div>
      )}

      {state.kind === 'error' && (
        <div
          role="alert"
          className="flex flex-col items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-8 text-center"
        >
          <h1 className="text-heading text-red-700">Unable to load this project.</h1>
          <p className="text-body text-red-700">{state.message}</p>
          <Button variant="secondary" onClick={retry} className="mt-2">
            Try again
          </Button>
        </div>
      )}
    </PageShell>
  );
}
