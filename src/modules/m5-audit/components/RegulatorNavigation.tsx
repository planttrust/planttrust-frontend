'use client';

import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';

const sections = [
  {
    id: 'audit-summary',
    label: 'Overview',
    icon: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  },
  {
    id: 'company-risk-ranking',
    label: 'Company risk ranking',
    icon: 'M4 20h16M7 16v-4m5 4V8m5 8V4',
  },
  { id: 'audit-trail', label: 'Audit trail', icon: 'M7 3h7l4 4v14H7zM14 3v5h4m-8 4h5m-5 4h5' },
  {
    id: 'escrow-transition-audit',
    label: 'Escrow transitions',
    icon: 'M4 8h15m-4-4 4 4-4 4M20 16H5m4-4-4 4 4 4',
  },
] as const;

type SectionId = (typeof sections)[number]['id'];

function sectionTarget(id: SectionId) {
  const target = document.getElementById(id);
  return target?.getClientRects().length ? target : null;
}

function sectionFromScroll(): SectionId | null {
  const page = document.scrollingElement;
  const scrollRange = page ? page.scrollHeight - page.clientHeight : 0;
  const offset = page?.scrollTop ?? 0;
  const atBottom = scrollRange > 0 && scrollRange - offset <= 2;

  const viewport = window.innerHeight;
  // Sweep farther down on short pages so intermediate sections can become current.
  const sweep = scrollRange > 0 ? Math.max(0, viewport - scrollRange) * (offset / scrollRange) : 0;
  const readingLine = Math.min(viewport * 0.3, 160) + sweep;
  let current: SectionId | null = null;
  for (const { id } of sections) {
    const section = sectionTarget(id);
    if (
      section &&
      (atBottom || current === null || section.getBoundingClientRect().top <= readingLine)
    ) {
      current = id;
    }
  }
  return current;
}

function reachedTarget(id: SectionId) {
  const page = document.scrollingElement;
  const target = sectionTarget(id);
  if (!page || !target) return false;

  const margin = Number.parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
  const desiredTop = page.scrollTop + target.getBoundingClientRect().top - margin;
  const clampedTop = Math.max(0, Math.min(desiredTop, page.scrollHeight - page.clientHeight));
  return Math.abs(page.scrollTop - clampedTop) <= 2;
}

export function RegulatorNavigation() {
  const [current, setCurrent] = useState<SectionId | null>('audit-summary');
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const links = useRef<HTMLDivElement>(null);
  const selection = useRef<SectionId | null>(null);
  const selectionTimer = useRef<number | undefined>(undefined);

  // Wait for smooth scrolling to settle, then verify where the viewport actually landed.
  const settleSelection = useCallback(() => {
    window.clearTimeout(selectionTimer.current);
    selectionTimer.current = window.setTimeout(() => {
      const id = selection.current;
      selection.current = null;
      selectionTimer.current = undefined;
      setCurrent(id && reachedTarget(id) ? id : sectionFromScroll());
    }, 160);
  }, []);

  const selectSection = useCallback(
    (id: SectionId, target: HTMLElement, focus = false) => {
      selection.current = id;
      setCurrent(id);
      setOpen(false);
      if (focus) {
        target.focus({ preventScroll: true });
      } else if (
        trigger.current?.getClientRects().length &&
        links.current?.contains(document.activeElement)
      ) {
        trigger.current.focus({ preventScroll: true });
      }
      target.scrollIntoView();
      settleSelection();
    },
    [settleSelection],
  );

  useEffect(() => {
    let frame = 0;
    let pendingFragment: SectionId | undefined;
    const main = document.getElementById('dashboard-content');
    const desktop = window.matchMedia('(min-width: 64rem)');

    function trackLayout() {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        if (pendingFragment && '#' + pendingFragment !== window.location.hash) {
          pendingFragment = undefined;
        }
        if (pendingFragment) {
          const target = sectionTarget(pendingFragment);
          if (target) {
            const id = pendingFragment;
            pendingFragment = undefined;
            selectSection(id, target);
            return;
          }
        }
        const selected = selection.current;
        if (selected && sectionTarget(selected)) return;
        if (selected) {
          selection.current = null;
          window.clearTimeout(selectionTimer.current);
          selectionTimer.current = undefined;
        }
        setCurrent(sectionFromScroll());
      });
    }

    function trackScroll() {
      if (selection.current) settleSelection();
      trackLayout();
    }

    function syncFragment() {
      window.clearTimeout(selectionTimer.current);
      selection.current = null;
      selectionTimer.current = undefined;
      pendingFragment = sections.find(({ id }) => '#' + id === window.location.hash)?.id;
      trackLayout();
    }

    function syncBreakpoint() {
      const active = document.activeElement;
      if (desktop.matches && active === trigger.current) {
        const activeLink = links.current?.querySelector<HTMLAnchorElement>('[aria-current]');
        (activeLink ?? links.current?.querySelector('a'))?.focus({ preventScroll: true });
      } else if (!desktop.matches && links.current?.contains(active)) {
        trigger.current?.focus({ preventScroll: true });
      }
      setOpen(false);
      trackLayout();
    }

    const resizeObserver = new ResizeObserver(trackLayout);
    const mutationObserver = new MutationObserver(trackLayout);
    if (main) {
      resizeObserver.observe(main);
      mutationObserver.observe(main, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ['id', 'hidden', 'class', 'style'],
      });
    }
    desktop.addEventListener('change', syncBreakpoint);
    window.addEventListener('scroll', trackScroll, { passive: true });
    window.addEventListener('resize', trackLayout);
    window.addEventListener('hashchange', syncFragment);
    window.addEventListener('popstate', syncFragment);
    syncFragment();

    return () => {
      desktop.removeEventListener('change', syncBreakpoint);
      resizeObserver.disconnect();
      mutationObserver.disconnect();
      window.removeEventListener('scroll', trackScroll);
      window.removeEventListener('resize', trackLayout);
      window.removeEventListener('hashchange', syncFragment);
      window.removeEventListener('popstate', syncFragment);
      window.cancelAnimationFrame(frame);
      window.clearTimeout(selectionTimer.current);
      selection.current = null;
      selectionTimer.current = undefined;
    };
  }, [selectSection, settleSelection]);

  function navigate(event: MouseEvent<HTMLAnchorElement>, id: SectionId) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    const target = sectionTarget(id);
    if (!target) return;

    event.preventDefault();
    const fragment = '#' + id;
    if (window.location.hash !== fragment) window.history.pushState(null, '', fragment);
    selectSection(id, target, true);
  }

  const currentLabel = sections.find(({ id }) => id === current)?.label ?? 'No sections available';

  return (
    <nav
      aria-label="Regulator navigation"
      className="px-4 py-3 lg:sticky lg:top-6 lg:p-0"
      onKeyDown={(event) => {
        if (open && event.key === 'Escape') {
          event.preventDefault();
          setOpen(false);
          trigger.current?.focus();
        }
      }}
    >
      <p className="mb-3 hidden px-3 text-caption font-bold tracking-wide text-muted uppercase lg:block">
        Dashboard sections
      </p>
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls="regulator-section-links"
        className="flex min-h-12 w-full items-center justify-between gap-3 rounded-control border border-border px-3 py-2 text-left hover:bg-tint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:hidden lg:focus:flex"
        onClick={() => setOpen(!open)}
      >
        <span className="min-w-0">
          <span className="block text-caption text-muted">Dashboard sections</span>
          <span className="block text-label text-ink">{currentLabel}</span>
        </span>
        <NavigationIcon path={open ? 'm6 15 6-6 6 6' : 'm6 9 6 6 6-6'} />
      </button>

      <div
        ref={links}
        id="regulator-section-links"
        className={(open ? 'block' : 'hidden') + ' mt-2 focus-within:block lg:mt-0 lg:block'}
      >
        <ul className="grid gap-1">
          {sections.map(({ id, label, icon }) => (
            <li key={id}>
              <a
                href={'#' + id}
                aria-current={current === id ? 'location' : undefined}
                className="m5-section-link relative flex min-h-11 items-center gap-2 rounded-control py-2 pr-2 pl-3 text-control text-ink no-underline hover:bg-tint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand motion-safe:transition-colors"
                onClick={(event) => navigate(event, id)}
              >
                <NavigationIcon path={icon} />
                {label}
              </a>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex items-center gap-3 border-t border-border px-3 pt-3 text-muted">
          <NavigationIcon path="M12 8v4l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
          <span>
            <span className="block text-label">Updates</span>
            <span className="block text-caption">Coming soon</span>
          </span>
        </div>
      </div>
    </nav>
  );
}

function NavigationIcon({ path }: { path: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      className="size-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={path} />
    </svg>
  );
}
