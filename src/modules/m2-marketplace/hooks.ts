'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError } from '@/shared/api/client';
import { useAuth } from '@/shared/auth/AuthProvider';

export type Resource<T> =
  { kind: 'loading' } | { kind: 'ready'; data: T } | { kind: 'error'; error: unknown };

/**
 * Loads something and lets the page load it again. `load` must be stable (useCallback or a module
 * function). `reload` keeps what's on screen while it fetches; `retry` shows loading again.
 */
export function useResource<T>(load: () => Promise<T>) {
  const { refresh } = useAuth();
  const [state, setState] = useState<Resource<T>>({ kind: 'loading' });
  const latest = useRef(0);

  const reload = useCallback(() => {
    const request = ++latest.current;
    load().then(
      (data) => {
        if (request === latest.current) setState({ kind: 'ready', data });
      },
      (error: unknown) => {
        if (request !== latest.current) return;
        // The session ended: ask again who is logged in, so the page shows the right thing.
        if (error instanceof ApiError && error.status === 401) void refresh();
        setState({ kind: 'error', error });
      },
    );
  }, [load, refresh]);

  // Also runs again when Next.js shows a page it kept in the background, so it isn't stale.
  useEffect(() => {
    const counter = latest;
    reload();
    // Ignore an answer that arrives after the page is left.
    return () => {
      counter.current++;
    };
  }, [reload]);

  const retry = useCallback(() => {
    setState({ kind: 'loading' });
    reload();
  }, [reload]);

  return { state, reload, retry };
}

/** The current time, updated every second while `ticking`. Used for reservation countdowns. */
export function useNow(ticking: boolean): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!ticking) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [ticking]);
  return now;
}

export interface Notice {
  tone: 'success' | 'error';
  text: string;
}

/** The result of the last action. Cleared when the page is left, so it doesn't linger. */
export function useNotice() {
  const [notice, setNotice] = useState<Notice | null>(null);
  useEffect(() => () => setNotice(null), []);
  return [notice, setNotice] as const;
}
