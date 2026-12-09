'use client';

import Link from 'next/link';
import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { buttonClasses } from '@/shared/ui/Button';

type Step = {
  title: string;
  label: string;
  heading: string;
  detail: string;
  checks: [string, string, string];
  action: { label: string; href: string };
  icon: ReactNode;
};

const iconProps = {
  'aria-hidden': true,
  viewBox: '0 0 24 24',
  className: 'size-6',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

const STEPS: Step[] = [
  {
    title: 'Check the company',
    label: 'People and documents',
    heading: 'Company verification',
    detail:
      'Review company registration and supporting documents. Uncertain extracted fields are sent to a human reviewer.',
    checks: ['Business registration', 'Supporting documents', 'Human review'],
    action: { label: 'Explore land projects', href: '/projects' },
    icon: (
      <svg {...iconProps}>
        <path d="M4 21V5l8-2v18M12 8h8v13M8 8v.01M8 12v.01M8 16v.01M16 12v.01M16 16v.01M2 21h20" />
      </svg>
    ),
  },
  {
    title: 'Explore the land',
    label: 'Location and evidence',
    heading: 'Project evidence',
    detail:
      'Examine the project boundary, document reviews and the evidence behind its Trust Index before choosing a stake.',
    checks: ['Land boundary', 'Document review', 'Trust Index'],
    action: { label: 'Browse open projects', href: '#projects' },
    icon: (
      <svg {...iconProps}>
        <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" />
        <circle cx="12" cy="9.5" r="2.5" />
      </svg>
    ),
  },
  {
    title: 'Review your investment',
    label: 'Terms and records',
    heading: 'Investment record',
    detail:
      'Review your investment amount and escrow status. Follow a recorded commitment through the project’s approval process.',
    checks: ['Investment amount', 'Escrow status', 'Release on milestone approval'],
    action: { label: 'Explore investments', href: '/projects' },
    icon: (
      <svg {...iconProps}>
        <rect x="3" y="6" width="18" height="14" rx="2" />
        <path d="M3 10h18M16 15h2M7 6V4h10v2" />
      </svg>
    ),
  },
  {
    title: 'Follow the progress',
    label: 'Updates and milestones',
    heading: 'Milestone evidence',
    detail:
      'Inspect progress reports, location checks and audit references as a project develops. Supporting evidence stays close to each milestone.',
    checks: ['Progress reports', 'Location checks', 'Audit records'],
    action: { label: 'Verify a record', href: '#verify' },
    icon: (
      <svg {...iconProps}>
        <path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6l8-3z" />
        <path d="M8.5 12l2.5 2.5 4.5-5" />
      </svg>
    ),
  },
];

/** The four steps as tabs, with the selected step's detail underneath. */
export function HowItWorks() {
  const [selected, setSelected] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const step = STEPS[selected];

  // Arrow keys move between steps; Home/End jump to the first/last.
  function onKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
    const last = STEPS.length - 1;
    let next: number | null = null;
    if (e.key === 'ArrowRight') next = selected === last ? 0 : selected + 1;
    else if (e.key === 'ArrowLeft') next = selected === 0 ? last : selected - 1;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = last;
    if (next === null) return;
    e.preventDefault();
    setSelected(next);
    tabs.current[next]?.focus();
  }

  return (
    <>
      <div
        role="tablist"
        aria-label="Steps"
        className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
      >
        {STEPS.map((s, i) => {
          const isSelected = i === selected;
          return (
            <button
              key={s.title}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              id={`step-tab-${i}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls="step-panel"
              tabIndex={isSelected ? 0 : -1}
              onClick={() => setSelected(i)}
              onKeyDown={onKeyDown}
              className={`flex flex-col items-start rounded-[16px] border p-5 text-left transition-colors ${
                isSelected
                  ? 'border-brand bg-brand text-surface shadow-[0_12px_28px_#0b1f1660]'
                  : 'border-surface/15 bg-surface/5 text-surface hover:border-surface/40'
              }`}
            >
              <span className="flex w-full items-center justify-between">
                <span
                  className={`rounded-md px-2 py-0.5 text-caption font-bold ${
                    isSelected ? 'bg-surface/20 text-surface' : 'bg-surface/15 text-surface'
                  }`}
                >
                  0{i + 1}
                </span>
                <span
                  aria-hidden="true"
                  className={isSelected ? 'text-surface' : 'text-surface/60'}
                >
                  {isSelected ? '✓' : '+'}
                </span>
              </span>
              <span className="mt-4 text-label">{s.title}</span>
              <span
                className={`text-caption ${isSelected ? 'text-surface/80' : 'text-surface/60'}`}
              >
                {s.label}
              </span>
            </button>
          );
        })}
      </div>

      <div
        id="step-panel"
        role="tabpanel"
        aria-labelledby={`step-tab-${selected}`}
        className="mt-4 grid gap-8 rounded-[20px] border border-border bg-surface p-6 text-ink md:grid-cols-[1.2fr_1fr] md:p-8"
      >
        <div>
          <div className="flex items-start justify-between gap-4">
            <h3 className="text-[26px] leading-tight font-extrabold">{step.heading}</h3>
            <span className="text-brand">{step.icon}</span>
          </div>
          <p className="mt-3 max-w-[520px] text-muted">{step.detail}</p>
          <Link href={step.action.href} className={`${buttonClasses('primary')} mt-6`}>
            {step.action.label}
          </Link>
        </div>
        <div className="rounded-[16px] border border-border bg-background p-5">
          <p className="text-caption font-bold tracking-[1.5px] text-muted">WHAT YOU CAN CHECK</p>
          <ul className="mt-3 divide-y divide-border">
            {step.checks.map((check) => (
              <li key={check} className="flex items-center gap-3 py-3 text-label">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="size-4 shrink-0 text-brand"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <path d="M5 12l5 5 9-10" />
                </svg>
                {check}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
