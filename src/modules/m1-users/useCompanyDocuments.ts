import { useCallback, useEffect, useState } from 'react';
import { ApiError } from '@/shared/api/client';
import { listDocuments } from './api';
import type { DocumentView } from './types';

/** How often to ask again while a document is still being read. */
const POLL_MS = 3_000;

export type DocumentsState =
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'ready'; documents: DocumentView[] };

/** The logged-in company's documents. Keeps asking while any of them is still being read. */
export function useCompanyDocuments() {
  const [state, setState] = useState<DocumentsState>({ kind: 'loading' });
  const [version, setVersion] = useState(0); // + 1 = load again

  useEffect(() => {
    const controller = new AbortController();
    listDocuments(controller.signal)
      .then((documents) => setState({ kind: 'ready', documents }))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        const message =
          err instanceof ApiError && err.status === 0
            ? err.message
            : "Your documents can't be loaded right now.";
        // If a list is already showing, keep it; the next poll tries again.
        setState((prev) => (prev.kind === 'ready' ? prev : { kind: 'error', message }));
      });
    return () => controller.abort();
  }, [version]);

  const processing =
    state.kind === 'ready' && state.documents.some((d) => d.status === 'processing');
  useEffect(() => {
    if (!processing) return;
    const timer = setTimeout(() => setVersion((v) => v + 1), POLL_MS);
    return () => clearTimeout(timer);
  }, [processing, state]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);

  /** Shows a just-uploaded document straight away, at the top. */
  const add = useCallback((document: DocumentView) => {
    setState((prev) => ({
      kind: 'ready',
      documents: [
        document,
        ...(prev.kind === 'ready' ? prev.documents.filter((d) => d.id !== document.id) : []),
      ],
    }));
  }, []);

  return { state, reload, add };
}
