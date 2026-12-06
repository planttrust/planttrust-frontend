'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useOpenProjects } from './useOpenProjects';

const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });

export function FeaturedProject() {
  const state = useOpenProjects();

  if (state.kind === 'loading') {
    return (
      <div
        aria-hidden="true"
        className="h-[460px] animate-pulse rounded-[24px] bg-ink/30 motion-reduce:animate-none"
      />
    );
  }
  if (state.kind === 'error' || state.projects.length === 0) return null;

  const p = state.projects[0];

  return (
    <article className="overflow-hidden rounded-[24px] bg-ink text-surface shadow-[0_24px_56px_#0f2a1d33]">
      <div className="relative h-[clamp(200px,24vw,320px)]">
        <Image
          src={p.photo ?? '/images/land-aerial.jpg'}
          alt={p.photo ? `${p.title}, ${p.location}` : ''}
          fill
          unoptimized={Boolean(p.photo)}
          sizes="(min-width: 768px) 45vw, 100vw"
          className="object-cover"
        />
        <span className="absolute top-4 left-4 rounded-full bg-surface/90 px-3 py-1 text-caption font-bold text-brand">
          Open for investment
        </span>
      </div>
      <div className="p-6">
        <h2 className="text-heading">{p.title}</h2>
        <p className="text-surface/80">
          {p.location}, {p.district}
        </p>
        <dl className="mt-4 grid grid-cols-3 gap-3 border-t border-surface/20 pt-4">
          <div>
            <dt className="text-caption text-surface/70">Crop</dt>
            <dd className="text-label">{p.crop}</dd>
          </div>
          <div>
            <dt className="text-caption text-surface/70">Funding goal</dt>
            <dd className="text-label">LKR {compact.format(p.fundingGoal)}</dd>
          </div>
          <div>
            <dt className="text-caption text-surface/70">Expected return</dt>
            <dd className="text-label">{p.expectedReturn}% a year</dd>
          </div>
        </dl>
        <Link
          href="/projects"
          className="mt-5 inline-flex min-h-12 items-center rounded-control bg-tint px-5 text-control font-bold text-brand transition-colors hover:bg-surface"
        >
          See open projects
        </Link>
      </div>
    </article>
  );
}
