import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { buttonClasses } from '@/shared/ui/Button';
import { HomeHeader } from './_home/HomeHeader';
import { OpenProjects } from './_home/OpenProjects';
import { VerifyRecord } from './_home/VerifyRecord';

export const metadata: Metadata = {
  title: { absolute: 'PlantTrust · Land investment with a record you can follow' },
  description:
    'Explore land projects in Sri Lanka, inspect the evidence, and follow your investment from first commitment to verified progress.',
  openGraph: {
    title: 'PlantTrust · Land investment with a record you can follow',
    description:
      'Explore land projects, inspect the evidence, and follow every step on a record you can check.',
    images: [
      {
        url: '/images/hill-estate.jpg',
        width: 1600,
        height: 899,
        alt: 'Terraced hill-country plantation',
      },
    ],
    type: 'website',
  },
};

const STEPS = [
  ['Check the company', 'People and documents'],
  ['Explore the land', 'Location and evidence'],
  ['Review your investment', 'Terms and records'],
  ['Follow the progress', 'Updates and milestones'],
] as const;

const FEATURES = [
  ['People & documents', 'Company onboarding and human review of supporting records.'],
  ['Investments & escrow', 'A clear view of commitments, ownership records and transfers.'],
  ['Risk, explained', 'Contract flags and explanations linked to supporting information.'],
  ['Proof from the site', 'Location-aware progress reports and milestone evidence.'],
  ['A traceable history', 'Audit references and a shared view of company trust signals.'],
] as const;

const QUESTIONS = [
  [
    'Does a high Trust Index guarantee a return?',
    'No. The Trust Index summarizes available evidence and review signals. It does not predict returns or remove investment risk.',
  ],
  [
    'Is an investment record the same as a land title?',
    'No. A recorded stake or ownership token is separate from legal land title. The project agreement and supporting documents explain your rights.',
  ],
] as const;

const card = 'rounded-[20px] border border-border bg-surface';
const lift = 'transition-shadow hover:shadow-[0_12px_32px_#153e2b14]';

export default function HomePage() {
  return (
    <>
      <a
        href="#main"
        className="sr-only rounded-control bg-surface px-4 py-2 text-label shadow focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50"
      >
        Skip to main content
      </a>
      <HomeHeader />
      <main id="main" tabIndex={-1} className="flex flex-col">
        {/* Hero */}
        <section className="mx-auto grid w-full max-w-[1320px] items-center gap-10 px-5 py-12 md:grid-cols-[1fr_1.05fr] md:px-12 md:py-20">
          <div>
            <span className="text-caption font-bold tracking-[1.8px] text-brand">
              LAND, PEOPLE &amp; LONG-TERM PROGRESS
            </span>
            <h1 className="mt-5 text-[clamp(40px,5vw,64px)] leading-[1.08] font-bold tracking-[-1.5px]">
              Invest in land.
              <br />
              Stay close to its progress.
            </h1>
            <p className="mt-5 max-w-[520px] text-lg leading-relaxed text-muted">
              Explore land projects, inspect the evidence, and follow your investment from first
              commitment to verified progress.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/projects" className={buttonClasses('primary')}>
                Explore land projects
              </Link>
              <a href="#how-it-works" className={buttonClasses('secondary')}>
                See how it works
              </a>
            </div>
          </div>
          <Image
            src="/images/hill-estate.jpg"
            alt="Terraced hill-country plantation"
            width={1600}
            height={899}
            sizes="(min-width: 768px) 50vw, 100vw"
            className="h-[clamp(240px,32vw,440px)] w-full rounded-[24px] object-cover"
            priority
          />
        </section>

        {/* Audiences */}
        <section className="mx-auto grid w-full max-w-[1320px] gap-4 px-5 md:grid-cols-2 md:px-12">
          <div className={`${card} ${lift} p-7`}>
            <span className="text-caption font-bold tracking-[1.8px] text-brand">
              FOR INVESTORS
            </span>
            <h2 className="mt-3 text-heading">Know the land behind your investment.</h2>
            <p className="mt-2 text-muted">
              Compare land, evidence and investment terms in one place.
            </p>
            <Link href="/projects" className={`${buttonClasses('secondary')} mt-5`}>
              Explore projects
            </Link>
          </div>
          <div className={`${card} ${lift} p-7`}>
            <span className="text-caption font-bold tracking-[1.8px] text-brand">
              FOR COMPANIES
            </span>
            <h2 className="mt-3 text-heading">Bring your project into clear view.</h2>
            <p className="mt-2 text-muted">
              Register your land and keep investors informed as it develops.
            </p>
            <Link href="/login" className={`${buttonClasses('secondary')} mt-5`}>
              Company workspace
            </Link>
          </div>
        </section>

        {/* Open projects (real data) */}
        <section
          id="projects"
          className="mx-auto w-full max-w-[1320px] scroll-mt-24 px-5 py-16 md:px-12"
        >
          <span className="text-caption font-bold tracking-[1.8px] text-brand">OPEN PROJECTS</span>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-title">A closer look at the land.</h2>
            <Link href="/projects" className="text-label text-brand">
              Browse all projects
            </Link>
          </div>
          <OpenProjects />
        </section>

        {/* How it works */}
        <section id="how-it-works" className="scroll-mt-24 bg-surface">
          <div className="mx-auto w-full max-w-[1320px] px-5 py-16 md:px-12">
            <span className="text-caption font-bold tracking-[1.8px] text-brand">
              HOW PLANTTRUST WORKS
            </span>
            <h2 className="mt-3 text-title">Know your next step.</h2>
            <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map(([title, detail], i) => (
                <li key={title} className="rounded-[18px] border border-border p-6">
                  <span className="text-caption font-bold text-brand">0{i + 1}</span>
                  <h3 className="mt-2 text-heading">{title}</h3>
                  <p className="mt-1 text-muted">{detail}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* The platform */}
        <section
          id="platform"
          className="mx-auto grid w-full max-w-[1320px] scroll-mt-24 gap-10 px-5 py-16 md:grid-cols-[0.9fr_1.1fr] md:px-12"
        >
          <div>
            <span className="text-caption font-bold tracking-[1.8px] text-brand">
              THE PLANTTRUST PLATFORM
            </span>
            <h2 className="mt-3 text-title">Trust is built from the details.</h2>
            <p className="mt-3 text-muted">
              A company record, a checked location, a milestone report. PlantTrust brings these
              pieces together so the story behind a project is easier to examine.
            </p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {FEATURES.map(([title, detail], i) => (
              <li key={title} className={`${card} p-5`}>
                <span className="text-caption font-bold text-brand">0{i + 1}</span>
                <h3 className="mt-1 text-label">{title}</h3>
                <p className="mt-1 text-muted">{detail}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* Verify a record */}
        <section
          id="verify"
          className="mx-auto w-full max-w-[920px] scroll-mt-24 px-5 pb-16 md:px-12"
        >
          <span className="text-caption font-bold tracking-[1.8px] text-brand">
            VERIFY A RECORD
          </span>
          <h2 className="mt-3 text-title">Check any record yourself.</h2>
          <p className="mt-2 text-muted">
            Every project registration and document on PlantTrust gets a unique record ID. Paste one
            to see whether it&apos;s stored and anchored on the blockchain. No account needed.
          </p>
          <VerifyRecord />
        </section>

        {/* Questions */}
        <section className="bg-surface">
          <div className="mx-auto w-full max-w-[920px] px-5 py-16 md:px-12">
            <span className="text-caption font-bold tracking-[1.8px] text-brand">
              BEFORE YOU BEGIN
            </span>
            <h2 className="mt-3 text-title">A few useful answers.</h2>
            <div className="mt-6 divide-y divide-border border-y border-border">
              {QUESTIONS.map(([question, answer]) => (
                <details key={question} className="group py-4">
                  <summary className="cursor-pointer list-none text-label marker:hidden">
                    {question}
                  </summary>
                  <p className="mt-2 text-muted">{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Call to action */}
        <section className="mx-auto w-full max-w-[1320px] px-5 py-16 md:px-12">
          <div className="flex flex-col items-start gap-4 rounded-[24px] bg-brand p-8 text-white md:flex-row md:items-center md:justify-between md:p-12">
            <div>
              <h2 className="text-title">Start with the evidence.</h2>
              <p className="mt-1 text-[#dcefe3]">
                Open a project. Ask questions. Get the full picture.
              </p>
            </div>
            <Link href="/projects" className={buttonClasses('secondary')}>
              Explore projects
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex w-full max-w-[1320px] flex-col gap-6 px-5 py-10 md:flex-row md:justify-between md:px-12">
          <div>
            <Image
              src="/brand/planttrust-wordmark-ink.svg"
              alt="PlantTrust"
              width={220}
              height={48}
              className="h-auto w-[160px]"
            />
            <p className="mt-2 text-muted">Land investment. A clearer point of view.</p>
          </div>
          <nav aria-label="Footer" className="flex gap-12 text-label">
            <div className="flex flex-col gap-2">
              <Link href="/projects">Projects</Link>
              <a href="#how-it-works">How it works</a>
              <a href="#platform">The platform</a>
              <a href="#verify">Verify a record</a>
            </div>
            <div className="flex flex-col gap-2">
              <Link href="/login">Sign in</Link>
              <Link href="/register">Create an account</Link>
            </div>
          </nav>
        </div>
        <p className="mx-auto max-w-3xl px-5 pb-3 text-center text-caption text-muted">
          Land investment involves risk, including the loss of the money you invest. Returns are not
          guaranteed. Read each project&apos;s documents before you invest.
        </p>
        <p className="pb-8 text-center text-caption text-muted">© 2026 PlantTrust</p>
      </footer>
    </>
  );
}
