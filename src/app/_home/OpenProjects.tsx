'use client';

import { useOpenProjects } from './useOpenProjects';

const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });
const full = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

/** Up to three open projects from the marketplace, loaded from the backend. */
export function OpenProjects() {
  const state = useOpenProjects();

  if (state.kind === 'loading') {
    return (
      <ul className="mt-8 grid gap-5 md:grid-cols-3" aria-busy="true">
        <span className="sr-only" role="status">
          Loading projects…
        </span>
        {[0, 1, 2].map((i) => (
          <li
            key={i}
            className="h-[210px] animate-pulse rounded-[24px] bg-surface motion-reduce:animate-none"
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

  return (
    <ul className="mt-8 grid gap-5 md:grid-cols-3">
      {state.projects.slice(0, 3).map((p) => (
        <li
          key={p.projectId}
          className="flex flex-col rounded-[24px] bg-surface p-6 transition-shadow hover:shadow-[0_12px_32px_#153e2b14]"
        >
          <span className="self-start rounded-md bg-brand/15 px-3 py-1 text-caption font-bold tracking-[1px] text-brand">
            {p.crop.toUpperCase()} · {p.district.toUpperCase()}
          </span>
          <h3 className="mt-3 text-heading">{p.title}</h3>
          <p className="text-muted">{p.location}</p>
          <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-border pt-4">
            <div>
              <dt className="text-caption text-muted">Funding goal</dt>
              <dd className="text-label" title={`LKR ${full.format(p.fundingGoal)}`}>
                LKR {compact.format(p.fundingGoal)}
              </dd>
            </div>
            <div>
              <dt className="text-caption text-muted">Expected return</dt>
              <dd className="text-label">{p.expectedReturn}% a year</dd>
            </div>
            <div>
              <dt className="text-caption text-muted">Duration</dt>
              <dd className="text-label">{p.duration} months</dd>
            </div>
          </dl>
        </li>
      ))}
    </ul>
  );
}
