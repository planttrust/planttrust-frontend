import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { buttonClasses } from '@/shared/ui/Button';
import { FeaturedProject } from './_home/FeaturedProject';
import { HeroActions } from './_home/HeroActions';
import { HeroStats } from './_home/HeroStats';
import { HomeHeader } from './_home/HomeHeader';
import { HowItWorks } from './_home/HowItWorks';
import { OpenProjects } from './_home/OpenProjects';
import { Reveal } from './_home/Reveal';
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

// Small line icons, drawn with the same stroke style as the prototype's.
function Icon({ d, className = 'size-5' }: { d: string; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={d} />
    </svg>
  );
}

const ICONS = {
  document: 'M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6',
  wallet: 'M3 7h18v13H3zM3 11h18M16 15.5h2M7 7V4h10v3',
  spark: 'M12 3v4M12 17v4M3 12h4M17 12h4M6.5 6.5l2.5 2.5M15 15l2.5 2.5M17.5 6.5L15 9M9 15l-2.5 2.5',
  pin: 'M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21zM12 7a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z',
  shield: 'M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6l8-3zM8.5 12l2.5 2.5 4.5-5',
  person: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  building: 'M4 21V5l8-2v18M12 8h8v13M2 21h20M8 8v.01M8 12v.01M8 16v.01M16 12v.01M16 16v.01',
};

const FEATURES = [
  [
    'People & documents',
    'Company onboarding and human review of supporting records.',
    ICONS.document,
  ],
  [
    'Investments & escrow',
    'A clear view of commitments, ownership records and transfers.',
    ICONS.wallet,
  ],
  [
    'Risk, explained',
    'Contract flags and explanations linked to supporting information.',
    ICONS.spark,
  ],
  ['Proof from the site', 'Location-aware progress reports and milestone evidence.', ICONS.pin],
  [
    'A traceable history',
    'Audit references and a shared view of company trust signals.',
    ICONS.shield,
  ],
] as const;

// The small label above a title. The colour is kept apart so dark sections can use the mint one.
const eyebrowBase = 'text-caption font-bold tracking-[1.8px]';
const eyebrow = `${eyebrowBase} text-brand`;
const eyebrowOnDark = `${eyebrowBase} text-[#9fd8b5]`;
const sectionTitle =
  'text-[clamp(30px,3.6vw,44px)] leading-[1.12] font-extrabold tracking-[-0.5px]';
const wrap = 'mx-auto w-full max-w-[1320px] px-5 md:px-12';
const footerLink = 'hover:text-surface';

function AudienceCard(props: {
  label: string;
  title: string;
  text: string;
  href: string;
  action: string;
  icon: string;
}) {
  return (
    <div className="rounded-[20px] border border-brand/10 bg-tint p-7 transition-shadow hover:shadow-[0_12px_32px_#153e2b14]">
      <span className="flex size-10 items-center justify-center rounded-[10px] bg-brand text-surface">
        <Icon d={props.icon} />
      </span>
      <p className={`mt-4 ${eyebrow}`}>{props.label}</p>
      <h2 className="mt-2 text-heading">{props.title}</h2>
      <p className="mt-1 text-muted">{props.text}</p>
      <Link href={props.href} className={`${buttonClasses('secondary')} mt-5`}>
        {props.action}
      </Link>
    </div>
  );
}

function SectionHead(props: { label: string; title: string; note?: ReactNode; dark?: boolean }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-6">
      <div>
        <p className={props.dark ? eyebrowOnDark : eyebrow}>{props.label}</p>
        <h2 className={`mt-3 ${sectionTitle}`}>{props.title}</h2>
      </div>
      {props.note && (
        <div className={`max-w-[300px] ${props.dark ? 'text-surface/75' : 'text-muted'}`}>
          {props.note}
        </div>
      )}
    </div>
  );
}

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
        {/* Hero: on a land photo, slid up under the floating header */}
        <section className="relative -mt-20 overflow-hidden bg-forest pt-20 text-surface">
          <Image
            src="/images/hill-estate.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-forest/85 md:bg-transparent md:bg-linear-to-r md:from-forest md:via-forest/85 md:to-forest/35"
          />
          <div
            className={`${wrap} relative grid items-center gap-12 py-12 md:grid-cols-[1fr_1fr] md:py-20`}
          >
            <div>
              <p className={`flex items-center gap-2 ${eyebrowBase} text-tint`}>
                <span aria-hidden="true" className="size-1.5 bg-tint" />
                LAND, PEOPLE &amp; LONG-TERM PROGRESS
              </p>
              <h1 className="mt-5 text-[clamp(42px,5.6vw,72px)] leading-[1.04] font-extrabold tracking-[-2px]">
                Invest in land.
                <br />
                Stay close to
                <br />
                <span className="text-[#9fd8b5]">its progress.</span>
              </h1>
              <p className="mt-6 max-w-[500px] text-lg leading-relaxed text-surface/80">
                Explore land projects, inspect the evidence, and follow your investment from first
                commitment to verified progress.
              </p>
              <HeroActions />
              <p className="mt-5 flex items-center gap-2 text-caption text-surface/70">
                <Icon d={ICONS.shield} className="size-4 text-tint" />
                Company records. Site evidence. A traceable history.
              </p>
              <HeroStats />
            </div>
            <FeaturedProject />
          </div>
        </section>

        {/* For investors / for companies */}
        <section className={`${wrap} grid gap-5 pt-16 md:grid-cols-2`}>
          <AudienceCard
            label="FOR INVESTORS"
            title="Know the land behind your investment."
            text="Compare land, evidence and investment terms in one place."
            href="/projects"
            action="Explore projects"
            icon={ICONS.person}
          />
          <AudienceCard
            label="FOR COMPANIES"
            title="Bring your project into clear view."
            text="Register your land and keep investors informed as it develops."
            href="/login"
            action="Company workspace"
            icon={ICONS.building}
          />
        </section>

        {/* Open projects */}
        <section id="projects" className="scroll-mt-24">
          <Reveal className={`${wrap} py-20`}>
            <SectionHead
              label="01 / EXPLORE THE POSSIBILITIES"
              title="A closer look at the land."
              note={
                <>
                  Different locations. The same focus on evidence.
                  <Link
                    href="/projects"
                    className="mt-2 block w-fit border-b-2 border-brand/30 pb-0.5 text-label text-brand hover:border-brand"
                  >
                    Browse all projects
                  </Link>
                </>
              }
            />
            <OpenProjects />
          </Reveal>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="scroll-mt-24 bg-forest text-surface">
          <Reveal className={`${wrap} py-20`}>
            <SectionHead
              dark
              label="HOW PLANTTRUST WORKS"
              title="Know your next step."
              note="Choose a step to explore the information you can review along the way."
            />
            <HowItWorks />
          </Reveal>
        </section>

        {/* The platform */}
        <section id="platform" className="scroll-mt-24">
          <Reveal className={`${wrap} grid gap-12 py-20 md:grid-cols-[0.8fr_1.2fr]`}>
            <div>
              <p className={eyebrow}>02 / THE PLANTTRUST PLATFORM</p>
              <h2 className={`mt-3 ${sectionTitle}`}>
                Trust is built
                <br />
                from the details.
              </h2>
              <p className="mt-4 max-w-[380px] text-muted">
                A company record, a checked location, a milestone report. PlantTrust brings these
                pieces together so the story behind a project is easier to examine.
              </p>
              <a href="#verify" className={`${buttonClasses('primary')} mt-6`}>
                Try certificate verification
              </a>
            </div>
            <ul className="divide-y divide-border border-y border-border">
              {FEATURES.map(([title, detail, icon], i) => (
                <li key={title} className="flex items-center gap-5 py-5">
                  <span className="w-6 text-caption text-muted">0{i + 1}</span>
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-tint text-brand">
                    <Icon d={icon} />
                  </span>
                  <div>
                    <h3 className="text-[16px] font-bold">{title}</h3>
                    <p className="text-muted">{detail}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Reveal>
        </section>

        {/* Photo strip */}
        <section
          aria-label="Land in progress"
          className="relative h-[clamp(240px,32vw,420px)] overflow-hidden"
        >
          <Image src="/images/land-aerial.jpg" alt="" fill sizes="100vw" className="object-cover" />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-linear-to-t from-forest/90 via-forest/30 to-transparent"
          />
          <p
            className={`${wrap} relative flex h-full items-end pb-10 text-[clamp(24px,3vw,36px)] leading-tight font-extrabold text-surface`}
          >
            Every project has a record you can follow.
          </p>
        </section>

        {/* Verify a record */}
        <section id="verify" className="scroll-mt-24 bg-tint">
          <Reveal className="mx-auto w-full max-w-[920px] px-5 py-20 md:px-12">
            <div className="rounded-[20px] border border-border bg-surface p-7 md:p-10">
              <p className={eyebrow}>03 / VERIFY A RECORD</p>
              <h2 className={`mt-3 ${sectionTitle}`}>Check any record yourself.</h2>
              <p className="mt-3 text-muted">
                Every project registration and document on PlantTrust gets a unique record ID. Paste
                one to see whether it&apos;s stored and anchored on the blockchain. No account
                needed.
              </p>
              <VerifyRecord />
            </div>
          </Reveal>
        </section>

        {/* Questions */}
        <section>
          <Reveal className={`${wrap} grid gap-10 py-20 md:grid-cols-[0.8fr_1.2fr]`}>
            <div>
              <p className={eyebrow}>BEFORE YOU BEGIN</p>
              <h2 className={`mt-3 ${sectionTitle}`}>A few useful answers.</h2>
              <p className="mt-3 text-muted">Clear expectations make for better decisions.</p>
            </div>
            <div className="divide-y divide-border border-y border-border">
              {QUESTIONS.map(([question, answer]) => (
                <details key={question} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center gap-3 text-label marker:hidden">
                    <span
                      aria-hidden="true"
                      className="text-brand transition-transform group-open:rotate-90"
                    >
                      ▸
                    </span>
                    {question}
                  </summary>
                  <p className="mt-2 pl-6 text-muted">{answer}</p>
                </details>
              ))}
            </div>
          </Reveal>
        </section>

        {/* Call to action */}
        <section className={`${wrap} pb-20`}>
          <Reveal className="flex flex-col items-start gap-5 rounded-[24px] bg-brand p-8 text-surface md:flex-row md:items-center md:justify-between md:p-12">
            <div>
              <p className={eyebrowOnDark}>YOUR NEXT STEP</p>
              <h2 className={`mt-2 ${sectionTitle}`}>Start with the evidence.</h2>
              <p className="mt-1 text-surface/80">
                Open a project. Ask questions. Get the full picture.
              </p>
            </div>
            <Link href="/projects" className={buttonClasses('secondary')}>
              Explore projects
            </Link>
          </Reveal>
        </section>
      </main>

      <footer className="bg-forest text-surface/75">
        <div
          className={`${wrap} grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.4fr]`}
        >
          <div>
            <Image
              src="/brand/planttrust-wordmark-ink.svg"
              alt="PlantTrust"
              width={220}
              height={48}
              className="h-auto w-[160px] brightness-0 invert"
            />
            <p className="mt-3">
              Land investment.
              <br />A clearer point of view.
            </p>
          </div>
          <nav aria-label="Discover">
            <p className="text-label text-surface">Discover</p>
            <ul className="mt-3 flex flex-col gap-2">
              <li>
                <Link href="/projects" className={footerLink}>
                  Projects
                </Link>
              </li>
              <li>
                <a href="#how-it-works" className={footerLink}>
                  How it works
                </a>
              </li>
              <li>
                <a href="#platform" className={footerLink}>
                  The platform
                </a>
              </li>
            </ul>
          </nav>
          <nav aria-label="Account">
            <p className="text-label text-surface">Account</p>
            <ul className="mt-3 flex flex-col gap-2">
              <li>
                <Link href="/login" className={footerLink}>
                  Sign in
                </Link>
              </li>
              <li>
                <Link href="/register" className={footerLink}>
                  Create an account
                </Link>
              </li>
              <li>
                <a href="#verify" className={footerLink}>
                  Verify a record
                </a>
              </li>
            </ul>
          </nav>
          <div>
            <p className="text-label text-surface">Before you invest</p>
            <p className="mt-3">
              Land investment involves risk, including the loss of the money you invest. Returns are
              not guaranteed. Read each project&apos;s documents before you invest.
            </p>
          </div>
        </div>
        <div
          className={`${wrap} flex flex-col gap-2 border-t border-surface/15 py-6 text-caption sm:flex-row sm:justify-between`}
        >
          <span>© 2026 PlantTrust</span>
          <span>
            Photos by{' '}
            <a
              href="https://unsplash.com/photos/aerial-view-of-green-fields-GURzQwO8Li0"
              className="underline-offset-4 hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              oleks film
            </a>{' '}
            and{' '}
            <a
              href="https://unsplash.com/photos/tea-plantations-on-a-misty-hillside-zDpRFX2n1Pw"
              className="underline-offset-4 hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              Anatoly Maltsev
            </a>{' '}
            on Unsplash
          </span>
        </div>
      </footer>
    </>
  );
}
