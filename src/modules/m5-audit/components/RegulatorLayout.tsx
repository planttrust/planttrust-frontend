import type { ReactNode } from 'react';
import { Button, buttonClasses } from '@/shared/ui/Button';
import './regulator-layout.css';

const sections = [
  { id: 'audit-summary', label: 'Audit overview' },
  { id: 'company-risk-ranking', label: 'Company risk ranking' },
  { id: 'audit-trail', label: 'Immutable audit trail' },
  { id: 'escrow-transition-audit', label: 'Escrow transition audit' },
];

interface RegulatorLayoutProps {
  children: ReactNode;
  overviewAction: ReactNode;
}

export function RegulatorLayout({ children, overviewAction }: RegulatorLayoutProps) {
  return (
    <div className="relative mx-auto grid w-full max-w-screen-2xl flex-1 grid-cols-[minmax(0,1fr)] content-start lg:grid-cols-[224px_minmax(0,1fr)]">
      <a
        href="#dashboard-content"
        className={`${buttonClasses()} sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-30`}
      >
        Skip to dashboard
      </a>
      <aside className="border-b border-border bg-surface lg:min-h-[720px] lg:border-r lg:border-b-0 lg:px-5 lg:pt-8">
        <nav aria-label="Regulator navigation" className="px-4 py-3 lg:p-0">
          <ul className="grid grid-cols-2 gap-2 text-caption lg:grid-cols-1 lg:gap-2.5">
            <li>
              <Button variant="navigation" className="w-full justify-start" disabled>
                Updates
              </Button>
            </li>
            <li>
              <a
                href="/regulator"
                aria-current="page"
                data-m5-current-nav
                className={`${buttonClasses('navigation')} w-full justify-start`}
              >
                Regulator
              </a>
            </li>
          </ul>
          <details className="mt-3">
            <summary className="cursor-pointer rounded-control px-2 py-2 text-label text-muted focus-visible:outline-2 focus-visible:outline-brand">
              Dashboard sections
            </summary>
            <ul className="grid gap-1 px-2 pb-2 text-control">
              {sections.map(({ id, label }) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    className="inline-block rounded-sm py-1 text-brand underline focus-visible:outline-2 focus-visible:outline-brand"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </details>
        </nav>
      </aside>
      <main
        id="dashboard-content"
        tabIndex={-1}
        className="min-w-0 px-4 pt-8 pb-12 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand sm:px-6 lg:px-8 lg:pt-12 xl:px-12"
      >
        <div className="mb-6 flex flex-wrap items-start justify-between gap-3 xl:mb-9">
          <div>
            <h1 className="text-title">Trust &amp; audit overview</h1>
            <p className="text-body text-muted sm:text-heading sm:font-normal">
              Inspect company risk signals and trace events across the platform.
            </p>
          </div>
          {overviewAction}
        </div>
        <div className="grid gap-6">{children}</div>
      </main>
    </div>
  );
}
