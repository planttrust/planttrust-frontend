'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import type { Listing } from '@/modules/m2-marketplace/types';
import { buttonClasses } from '@/shared/ui/Button';
import { cropColour } from './cropColours';
import { placeName, useOpenProjects } from './useOpenProjects';

const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });
const full = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

/** Open projects from the marketplace, filterable by crop. Shows up to three. */
export function OpenProjects() {
  const state = useOpenProjects();
  const [crop, setCrop] = useState<string | null>(null);

  if (state.kind === 'loading') {
    return (
      <ul className="mt-8 grid gap-5 md:grid-cols-3" aria-busy="true">
        <span className="sr-only" role="status">
          Loading projects…
        </span>
        {[0, 1, 2].map((i) => (
          <li
            key={i}
            className="h-[380px] animate-pulse rounded-[20px] border border-border bg-surface motion-reduce:animate-none"
          />
        ))}
      </ul>
    );
  }
  if (state.kind === 'error') {
    return (
      <p role="alert" className="mt-6 text-muted">
        Projects can&apos;t be loaded right now. Please try again in a moment.
      </p>
    );
  }
  if (state.projects.length === 0) {
    return <p className="mt-6 text-muted">No projects are open for investment right now.</p>;
  }

  const crops = [...new Set(state.projects.map((p) => p.crop))].sort();
  const shown = state.projects.filter((p) => crop === null || p.crop === crop).slice(0, 3);

  return (
    <>
      {crops.length > 1 && (
        <div role="group" aria-label="Filter by crop" className="mt-6 flex flex-wrap gap-2">
          {[null, ...crops].map((c) => (
            <button
              key={c ?? 'all'}
              type="button"
              aria-pressed={crop === c}
              onClick={() => setCrop(c)}
              className="rounded-full border border-border bg-surface px-4 py-2 text-label transition-colors hover:bg-tint aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-surface"
            >
              {c ?? 'All'}
            </button>
          ))}
        </div>
      )}
      <ul className="mt-6 grid gap-5 md:grid-cols-3">
        {shown.map((p) => (
          <ProjectCard key={p.projectId} project={p} />
        ))}
      </ul>
    </>
  );
}

function ProjectCard({ project: p }: { project: Listing }) {
  const raised = Math.min(100, Math.round((p.fundedAmount / p.fundingGoal) * 100));

  return (
    <li className="flex flex-col overflow-hidden rounded-[20px] border border-border bg-surface transition-shadow hover:shadow-[0_12px_32px_#153e2b14]">
      <div className={`relative h-[160px] ${p.photo ? '' : cropColour(p.crop)}`}>
        {p.photo ? (
          <Image
            src={p.photo}
            alt={`${p.title}, ${p.location}`}
            fill
            unoptimized
            sizes="(min-width: 768px) 33vw, 100vw"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-surface">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="size-10"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 21c0-9 5-15 15-16-1 10-7 15-15 16z" />
              <path d="M5 21l8-8" />
            </svg>
            <span className="text-label">{p.crop}</span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-3">
          <span className="text-caption font-bold tracking-[1px] text-muted">
            {p.crop.toUpperCase()}
          </span>
          {p.anchorId && (
            <span className="flex items-center gap-1 rounded-md bg-tint px-2 py-0.5 text-caption font-bold text-brand">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="size-3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <path d="M5 12l5 5 9-10" />
              </svg>
              On record
            </span>
          )}
        </div>
        <h3 className="mt-2 text-heading">{p.title}</h3>
        <p className="flex items-center gap-1 text-muted">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-4 shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" />
            <circle cx="12" cy="9.5" r="2.5" />
          </svg>
          {placeName(p)}
        </p>

        <div className="mt-4">
          <div
            role="progressbar"
            aria-label={`Funding raised for ${p.title}`}
            aria-valuenow={raised}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-1.5 rounded-full bg-tint"
          >
            <div className="h-full rounded-full bg-brand" style={{ width: `${raised}%` }} />
          </div>
          <p className="mt-2 flex justify-between text-caption text-muted">
            <span title={`LKR ${full.format(p.fundedAmount)} of ${full.format(p.fundingGoal)}`}>
              LKR {compact.format(p.fundedAmount)} of {compact.format(p.fundingGoal)} raised
            </span>
            <span>{raised}%</span>
          </p>
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-border pt-4">
          <div>
            <p className="text-caption text-muted">Expected return</p>
            <p className="text-label">
              {p.expectedReturn}% a year · {p.duration} months
            </p>
          </div>
          <Link href="/projects" className={`${buttonClasses('primary')} min-h-10 px-3 py-2`}>
            View projects
          </Link>
        </div>
      </div>
    </li>
  );
}
