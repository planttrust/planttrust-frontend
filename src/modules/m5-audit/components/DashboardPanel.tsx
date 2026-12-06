import type { ReactNode } from 'react';

interface DashboardPanelProps {
  id: string;
  title: string;
  className?: string;
  actions?: ReactNode;
  children: ReactNode;
}

export function DashboardPanel({
  id,
  title,
  actions,
  className = '',
  children,
}: DashboardPanelProps) {
  return (
    <section
      id={id}
      tabIndex={-1}
      aria-labelledby={`${id}-title`}
      className={`min-w-0 scroll-mt-4 rounded-2xl border border-border bg-surface p-4 focus-visible:outline-2 focus-visible:outline-brand sm:p-6 ${className}`}
    >
      <header className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 id={`${id}-title`} className="text-heading">
          {title}
        </h2>
        {actions}
      </header>
      {children}
    </section>
  );
}

export function DashboardTable({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div
      role="region"
      aria-label={`${label} table`}
      tabIndex={0}
      className="overflow-x-auto focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand"
    >
      <table
        aria-label={label}
        className="w-full min-w-[32rem] text-left [&_td]:px-3 [&_td]:py-3 [&_th]:px-3"
      >
        {children}
      </table>
    </div>
  );
}
