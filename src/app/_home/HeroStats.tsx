'use client';

import { useOpenProjects } from './useOpenProjects';

const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });

/** Live figures from the open listings. Hidden when the backend can't be reached. */
export function HeroStats() {
  const state = useOpenProjects();

  if (state.kind === 'error') return null;
  if (state.kind === 'loading') {
    return (
      <div aria-hidden="true" className="mt-8 flex gap-8">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-12 w-24 animate-pulse rounded-md bg-surface/10 motion-reduce:animate-none"
          />
        ))}
      </div>
    );
  }

  const projects = state.projects;
  if (projects.length === 0) return null;
  const sought = projects.reduce((sum, p) => sum + p.fundingGoal, 0);
  const districts = new Set(projects.map((p) => p.district)).size;

  const stats = [
    [String(projects.length), projects.length === 1 ? 'Open project' : 'Open projects'],
    [`LKR ${compact.format(sought)}`, 'Funding sought'],
    [String(districts), districts === 1 ? 'District' : 'Districts'],
  ] as const;

  return (
    <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4 border-t border-surface/20 pt-6">
      {stats.map(([value, label]) => (
        <div key={label}>
          <dd className="text-[28px] leading-none font-extrabold text-surface">{value}</dd>
          <dt className="mt-1 text-caption text-surface/70">{label}</dt>
        </div>
      ))}
    </dl>
  );
}
