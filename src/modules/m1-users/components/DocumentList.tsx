'use client';

import { FileText } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/shared/ui/Button';
import { getDocument } from '../api';
import { DOCUMENT_STATUS, dateTime, documentTypeLabel, formatSize } from '../documents';
import type { DocumentDetail } from '../types';
import type { DocumentsState } from '../useCompanyDocuments';

/** "Show the text we read": loads the document's read text the first time it's opened. */
function ReadText({ id }: { id: string }) {
  const [open, setOpen] = useState(false);
  const [detail, setDetail] = useState<DocumentDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function toggle() {
    if (open) return setOpen(false);
    setOpen(true);
    if (detail) return;
    setError(null);
    try {
      setDetail(await getDocument(id));
    } catch {
      setError("The text can't be loaded right now.");
    }
  }

  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => void toggle()}
        className="text-label text-brand underline underline-offset-4"
      >
        {open ? 'Hide the text we read' : 'Show the text we read'}
      </button>
      {open &&
        (error ? (
          <p role="alert" className="mt-2 text-label text-red-700">
            {error}
          </p>
        ) : !detail ? (
          <p className="mt-2 text-caption text-muted">Loading…</p>
        ) : (
          <div className="mt-2">
            {detail.ocrConfidence !== null && (
              <p className="text-caption text-muted">
                Reading confidence: {Math.round(detail.ocrConfidence)}%
              </p>
            )}
            <pre className="mt-1 max-h-64 overflow-auto rounded-control bg-background p-3 font-sans text-caption whitespace-pre-wrap">
              {detail.ocrText || 'No text was found.'}
            </pre>
          </div>
        ))}
    </div>
  );
}

/** The company's uploaded documents, newest first, with how far reading has got. */
export function DocumentList({ state, onRetry }: { state: DocumentsState; onRetry(): void }) {
  if (state.kind === 'loading') {
    return <p className="text-body text-muted">Loading your documents…</p>;
  }
  if (state.kind === 'error') {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <p role="alert" className="text-body text-red-700">
          {state.message}
        </p>
        <Button variant="secondary" onClick={onRetry} className="min-h-10 py-2">
          Try again
        </Button>
      </div>
    );
  }
  if (state.documents.length === 0) {
    return (
      <p className="text-body text-muted">
        No documents yet. Start with your business registration certificate.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-border rounded-2xl border border-border bg-surface">
      {state.documents.map((d) => {
        const status = DOCUMENT_STATUS[d.status];
        return (
          <li key={d.id} className="grid gap-2 px-4 py-4 sm:px-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex min-w-0 items-start gap-3">
                <FileText aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-muted" />
                <div className="min-w-0">
                  <p className="text-label">{documentTypeLabel(d.documentType)}</p>
                  <p className="text-body break-all text-muted">{d.originalName}</p>
                  <p className="text-caption text-muted">
                    {formatSize(d.sizeBytes)} · uploaded{' '}
                    <time dateTime={d.uploadedAt}>{dateTime.format(new Date(d.uploadedAt))}</time>
                  </p>
                </div>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-caption font-bold whitespace-nowrap ${status.tone}`}
              >
                {status.label}
              </span>
            </div>
            {status.note && <p className="text-caption text-muted">{status.note}</p>}
            {(d.status === 'read' || d.status === 'needs_review') && <ReadText id={d.id} />}
          </li>
        );
      })}
    </ul>
  );
}
