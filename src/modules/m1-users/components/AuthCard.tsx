import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';

interface Props {
  eyebrow: string;
  title: string;
  intro?: ReactNode;
  children: ReactNode;
}

/** One centred card under the logo, for the signed-out account pages (forgot and reset password). */
export function AuthCard({ eyebrow, title, intro, children }: Props) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[1320px] flex-col px-5 pt-6 pb-6 md:px-12 md:pt-8">
      <Link href="/" className="inline-flex self-start" aria-label="PlantTrust home">
        <Image
          src="/brand/planttrust-wordmark-ink.svg"
          alt="PlantTrust"
          width={190}
          height={46}
          priority
        />
      </Link>

      <div className="flex flex-1 items-start justify-center py-8 md:items-center">
        <div className="w-full max-w-[480px] rounded-[22px] border border-border bg-surface p-6 shadow-[0_12px_38px_#153e2b08] sm:p-8">
          <span className="text-caption font-bold tracking-[1.8px] text-brand">{eyebrow}</span>
          <h1 className="mt-3 mb-3 text-[30px] leading-tight font-bold">{title}</h1>
          {intro && <p className="text-muted">{intro}</p>}
          {children}
        </div>
      </div>

      <p className="text-center text-caption text-muted md:text-left">© 2026 PlantTrust</p>
    </main>
  );
}
