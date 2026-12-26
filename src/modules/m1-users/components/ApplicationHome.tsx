'use client';

import { Check } from 'lucide-react';
import Link from 'next/link';
import { useEffect, type ReactNode } from 'react';
import { useAuth } from '@/shared/auth/AuthProvider';
import type { ApplicationStatus } from '@/shared/auth/session';
import { useCompanyDocuments } from '../useCompanyDocuments';
import { DocumentList } from './DocumentList';
import { DocumentUpload } from './DocumentUpload';

const STATUS: Record<
  ApplicationStatus,
  { label: string; tone: string; title: string; text: string }
> = {
  pending: {
    label: 'Under review',
    tone: 'bg-[#fff6e0] text-[#7a5300]',
    title: 'Your application is with the review team',
    text: 'An administrator checks your company details against your documents. Upload them below while you wait.',
  },
  changes_required: {
    label: 'Changes required',
    tone: 'bg-[#fdecea] text-red-700',
    title: 'A few details need your attention',
    text: 'An administrator asked for changes. Upload the corrected or missing documents below.',
  },
  approved: {
    label: 'Approved',
    tone: 'bg-tint text-brand',
    title: 'Your company is verified',
    text: 'You can register land projects for funding. Add land deeds below for the land you register.',
  },
  rejected: {
    label: 'Not accepted',
    tone: 'bg-[#fdecea] text-red-700',
    title: 'Your application was not accepted',
    text: "This company can't be registered on PlantTrust.",
  },
};

function Step({ done, children }: { done: boolean; children: ReactNode }) {
  return (
    <li className="flex items-start gap-3 text-body">
      <span
        aria-hidden="true"
        className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full ${
          done ? 'bg-brand text-surface' : 'border border-border bg-background'
        }`}
      >
        {done && <Check className="size-3.5" />}
      </span>
      <span>
        <span className="sr-only">{done ? 'Done: ' : 'Not done yet: '}</span>
        {children}
      </span>
    </li>
  );
}

/** /company/application: the company's review status, and its documents (upload and list). */
export function ApplicationHome() {
  const { user, refresh } = useAuth();
  const documents = useCompanyDocuments();

  // The status can change after sign-in (an administrator reviews it), so ask again on each visit.
  useEffect(() => {
    void refresh();
  }, [refresh]);

  if (!user) return null;
  const company = user.company;
  const applicationStatus = company?.applicationStatus ?? 'pending';
  const status = STATUS[applicationStatus];
  const uploaded = documents.state.kind === 'ready' && documents.state.documents.length > 0;

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-5 py-8 md:px-8">
      <header>
        <span className="text-caption font-bold tracking-[1.8px] text-brand">
          COMPANY APPLICATION
        </span>
        <h1 className="mt-2 text-title break-words">{company?.companyName ?? user.name}</h1>
        {company && <p className="text-muted">Registration number {company.registrationNumber}</p>}
      </header>

      <section
        aria-labelledby="application-status"
        className="rounded-2xl border border-border bg-surface p-5 sm:p-6"
      >
        <span
          className={`inline-block rounded-full px-2.5 py-0.5 text-caption font-bold ${status.tone}`}
        >
          {status.label}
        </span>
        <h2 id="application-status" className="mt-3 text-heading">
          {status.title}
        </h2>
        <p className="mt-1 text-body text-muted">{status.text}</p>
        <ol className="mt-5 grid gap-3">
          <Step done={user.emailVerified}>
            Email address verified
            {!user.emailVerified && (
              <>
                {' · '}
                <Link
                  href="/verify-email"
                  className="font-bold text-brand underline underline-offset-4"
                >
                  Verify now
                </Link>
              </>
            )}
          </Step>
          <Step done={uploaded}>Supporting documents uploaded</Step>
          <Step done={applicationStatus === 'approved'}>Checked by an administrator</Step>
        </ol>
      </section>

      {applicationStatus !== 'rejected' && (
        <section
          aria-labelledby="upload-title"
          className="rounded-2xl border border-border bg-surface p-5 sm:p-6"
        >
          <h2 id="upload-title" className="text-heading">
            Upload a document
          </h2>
          <p className="mt-1 mb-4 text-body text-muted">
            We read each document automatically, and an administrator compares it with your company
            details.
          </p>
          <DocumentUpload onUploaded={documents.add} />
        </section>
      )}

      <section aria-labelledby="documents-title">
        <h2 id="documents-title" className="mb-3 text-heading">
          Your documents
        </h2>
        <DocumentList state={documents.state} onRetry={documents.reload} />
      </section>
    </main>
  );
}
