'use client';

import Image from 'next/image';
import Link from 'next/link';
import { cropColour } from './cropColours';
import { placeName, useOpenProjects } from './useOpenProjects';

const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });

export function FeaturedProject() {
  const state = useOpenProjects();

  if (state.kind === 'loading') {
    return (
      <div
        aria-hidden="true"
        className="h-[480px] animate-pulse rounded-[24px] bg-surface/10 motion-reduce:animate-none"
      />
    );
  }
  if (state.kind === 'error' || state.projects.length === 0) return null;

  const p = state.projects[0];
  const raised = Math.min(100, Math.round((p.fundedAmount / p.fundingGoal) * 100));

  return (
    <article className="overflow-hidden rounded-[24px] bg-[#1d4d36] text-surface shadow-[0_24px_56px_#0b1f1640] ring-1 ring-surface/15">
      <div className={`relative h-[clamp(220px,22vw,300px)] ${p.photo ? '' : cropColour(p.crop)}`}>
        {p.photo ? (
          <Image
            src={p.photo}
            alt={`${p.title}, ${p.location}`}
            fill
            unoptimized
            sizes="(min-width: 768px) 45vw, 100vw"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-surface">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="size-12"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 21c0-9 5-15 15-16-1 10-7 15-15 16z" />
              <path d="M5 21l8-8" />
            </svg>
            <span className="text-label">{p.crop}</span>
          </div>
        )}
        <span className="absolute top-4 left-4 rounded-md bg-surface/95 px-3 py-1 text-caption font-bold tracking-[1.5px] text-ink">
          FEATURED PROJECT / 01
        </span>
      </div>
      <div className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="flex items-center gap-2 text-caption font-bold tracking-[1.5px] text-surface/70">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="size-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M8 12l3 3 5-6" />
              </svg>
              PROJECT SNAPSHOT
            </span>
            <h2 className="mt-2 text-heading">{p.title}</h2>
            <p className="text-surface/80">{placeName(p)}</p>
          </div>
          <div className="text-right">
            <p className="text-[36px] leading-none font-extrabold">{p.expectedReturn}%</p>
            <p className="mt-1 text-caption tracking-[1px] text-surface/70">
              EXPECTED RETURN / YEAR
            </p>
          </div>
        </div>
        <div className="mt-5 flex items-end justify-between gap-4 border-t border-surface/20 pt-4">
          <div className="min-w-0 flex-1">
            <div
              role="progressbar"
              aria-label="Funding raised"
              aria-valuenow={raised}
              aria-valuemin={0}
              aria-valuemax={100}
              className="h-1.5 rounded-full bg-surface/20"
            >
              <div className="h-full rounded-full bg-tint" style={{ width: `${raised}%` }} />
            </div>
            <p className="mt-2 text-caption text-surface/80">
              LKR {compact.format(p.fundedAmount)} of {compact.format(p.fundingGoal)} raised
            </p>
          </div>
          <Link
            href="/projects"
            className="inline-flex min-h-11 shrink-0 items-center rounded-control bg-tint px-4 text-control font-bold text-brand transition-colors hover:bg-surface"
          >
            View projects
          </Link>
        </div>
      </div>
    </article>
  );
}
