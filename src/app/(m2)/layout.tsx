import type { ReactNode } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { InvestorNav } from '@/modules/m2-marketplace/components/InvestorNav';

export default function M2Layout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div className="min-h-screen bg-background md:flex">
      <aside className="flex w-full flex-col bg-[#123D2B] text-white md:fixed md:inset-y-0 md:w-64">
        <div className="border-b border-white/10 px-6 py-6">
          <Link
            href="/projects"
            className="flex flex-col gap-2 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            <Image
              src="/brand/planttrust-logo.svg"
              alt="Plantrust"
              width={198}
              height={48}
              priority
              className="h-auto w-40"
            />

            <p className="pl-1 text-xs tracking-wide text-white/60">Investor Workspace</p>
          </Link>
        </div>

        <InvestorNav />

        <div className="hidden border-t border-white/10 p-6 text-xs text-white/50 md:block">
          Growing trust. Growing futures.
        </div>
      </aside>

      <main className="min-w-0 flex-1 md:ml-64">{children}</main>
    </div>
  );
}
