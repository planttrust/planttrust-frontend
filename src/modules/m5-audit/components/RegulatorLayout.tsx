import type { ReactNode } from 'react';
import { buttonClasses } from '@/shared/ui/Button';
import { RegulatorNavigation } from './RegulatorNavigation';
import './regulator-layout.css';

interface RegulatorLayoutProps {
  children: ReactNode;
  overviewAction: ReactNode;
}

export function RegulatorLayout({ children, overviewAction }: RegulatorLayoutProps) {
  return (
    <div className="relative grid w-full flex-1 grid-cols-[minmax(0,1fr)] content-start lg:grid-cols-[224px_minmax(0,1fr)]">
      <a
        href="#dashboard-content"
        className={`${buttonClasses()} sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-30`}
      >
        Skip to dashboard
      </a>
      <aside className="border-b border-border bg-surface lg:min-h-[720px] lg:border-r lg:border-b-0 lg:px-5 lg:pt-8">
        <RegulatorNavigation />
      </aside>
      <main
        id="dashboard-content"
        tabIndex={-1}
        className="w-full min-w-0 max-w-[1312px] justify-self-center px-4 pt-8 pb-12 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand sm:px-6 lg:px-8 lg:pt-12 xl:px-12"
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
