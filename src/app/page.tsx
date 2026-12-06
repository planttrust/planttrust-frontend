import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { buttonClasses } from '@/shared/ui/Button';
import { FeaturedProject } from './_home/FeaturedProject';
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

const eyebrow = 'text-caption font-bold tracking-[1.8px] text-brand';
const bigTitle = 'text-[clamp(32px,4vw,48px)] leading-[1.15] font-bold tracking-[-0.5px]';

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
        {/* Hero: full-width photo, headline on the left, live project card on the right */}
        <section className="relative isolate overflow-hidden">
          <Image
            src="/images/hill-estate.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="-z-20 object-cover"
          />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink/80 via-ink/50 to-ink/10" />
          <div className="mx-auto grid w-full max-w-[1320px] items-center gap-10 px-5 py-16 md:grid-cols-[1fr_1fr] md:px-12 md:py-24">
            <div className="text-surface">
              <h1 className="text-[clamp(40px,5.5vw,72px)] leading-[1.15] font-bold tracking-[-1px]">
                Invest in land.
                <br />
                Stay close to its progress.
              </h1>
              <p className="mt-5 max-w-[520px] text-lg leading-relaxed text-surface/85">
                Explore land projects, inspect the evidence, and follow your investment from first
                commitment to verified progress.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/projects" className={buttonClasses('primary')}>
                  Explore land projects
                </Link>
                <a href="#how-it-works" className={`${buttonClasses('secondary')} px-6`}>
                  See how it works
                </a>
              </div>
            </div>
            <FeaturedProject />
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="scroll-mt-24 bg-tint">
          <div className="mx-auto w-full max-w-[1320px] px-5 py-16 md:px-12 md:py-20">
            <h2 className={bigTitle}>Know your next step</h2>
            <ol className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map(([title, detail], i) => (
                <li
                  key={title}
                  className="flex min-h-[180px] flex-col rounded-[24px] bg-surface p-6 text-center"
                >
                  <span className="self-end rounded-md bg-brand/20 px-3 py-1 text-label text-brand">
                    0{i + 1}
                  </span>
                  <h3 className="mt-3 text-heading text-brand">{title}</h3>
                  <p className="mt-1 text-muted">{detail}</p>
                </li>
              ))}
            </ol>
            <div className="mt-10 rounded-[24px] bg-surface px-6 py-12 text-center md:px-12">
              <h3 className="text-[clamp(26px,3vw,36px)] font-bold">Investment record</h3>
              <p className="mx-auto mt-3 max-w-[620px] text-muted">
                Review your investment amount and escrow status. Follow a recorded commitment
                through the project&apos;s approval process.
              </p>
              <Link href="/projects" className={`${buttonClasses('primary')} mt-8`}>
                Explore investments
              </Link>
            </div>
          </div>
        </section>

        {/* Open projects (live data) */}
        <section id="projects" className="scroll-mt-24 bg-tint">
          <div className="mx-auto w-full max-w-[1320px] px-5 pb-16 md:px-12 md:pb-20">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className={eyebrow}>OPEN PROJECTS</span>
                <h2 className={`mt-2 ${bigTitle}`}>A closer look at the land</h2>
              </div>
              <Link href="/projects" className="text-label text-brand">
                Browse all projects
              </Link>
            </div>
            <OpenProjects />
          </div>
        </section>

        {/* The platform */}
        <section id="platform" className="scroll-mt-24">
          <div className="mx-auto w-full max-w-[1320px] px-5 py-12 md:px-12">
            <div className="grid items-center gap-8 border-y border-ink/30 py-16 md:grid-cols-2 md:px-16">
              <h2 className="text-[clamp(36px,4.5vw,56px)] leading-[1.2] font-bold tracking-[1px]">
                Trust is built
                <br />
                from the details
              </h2>
              <div className="text-xl leading-relaxed font-bold text-muted">
                <p>
                  A company record, a checked location, a milestone report. PlantTrust brings these
                  pieces together so the story behind a project is easier to examine.
                </p>
                <a href="#verify" className="mt-2 inline-block underline-offset-4 hover:underline">
                  Try certificate verification
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Verify a record */}
        <section
          id="verify"
          className="mx-auto w-full max-w-[920px] scroll-mt-24 px-5 pb-16 md:px-12"
        >
          <div className="rounded-[24px] bg-surface p-8 md:p-10">
            <span className={eyebrow}>VERIFY A RECORD</span>
            <h2 className="mt-3 text-title">Check any record yourself.</h2>
            <p className="mt-2 text-muted">
              Every project registration and document on PlantTrust gets a unique record ID. Paste
              one to see whether it&apos;s stored and anchored on the blockchain. No account needed.
            </p>
            <VerifyRecord />
          </div>
        </section>

        {/* Questions */}
        <section className="bg-surface">
          <div className="mx-auto w-full max-w-[920px] px-5 py-16 md:px-12">
            <span className={eyebrow}>BEFORE YOU BEGIN</span>
            <h2 className={`mt-2 ${bigTitle}`}>A few useful answers</h2>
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
      </main>

      <footer className="bg-[#b6c6b8] text-ink">
        <div className="mx-auto flex w-full max-w-[1320px] flex-col gap-6 px-5 py-12 md:flex-row md:justify-between md:px-12">
          <div>
            <Image
              src="/brand/planttrust-wordmark-ink.svg"
              alt="PlantTrust"
              width={220}
              height={48}
              className="h-auto w-[160px]"
            />
            <p className="mt-2 text-ink/75">Land investment. A clearer point of view.</p>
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
        <p className="mx-auto max-w-3xl px-5 pb-3 text-center text-caption text-ink/75">
          Land investment involves risk, including the loss of the money you invest. Returns are not
          guaranteed. Read each project&apos;s documents before you invest.
        </p>
        <p className="pb-8 text-center text-caption text-ink/75">© 2026 PlantTrust</p>
      </footer>
    </>
  );
}
