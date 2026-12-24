import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError } from '@/shared/api/client';
import { getDashboard, getRecentAuditEvents, InvalidDashboardResponse } from './api';
import type { AuditEvent, DashboardSummary } from './types';

type DashboardFailure =
  | { kind: 'session' | 'access'; message: string }
  | { kind: 'retryable'; message: string; retryAt?: number };

type DashboardState =
  | { status: 'loading' }
  | {
      status: 'success';
      summary: DashboardSummary;
      events: AuditEvent[] | null;
      refreshed: boolean;
    }
  | { status: 'error'; failure: DashboardFailure };

export function useRegulatorDashboard() {
  const [state, setState] = useState<DashboardState>({ status: 'loading' });
  const inFlight = useRef<AbortController | null>(null);
  const retryNotBefore = useRef(0);

  const load = useCallback(async (refreshed = false) => {
    if (inFlight.current || Date.now() < retryNotBefore.current) return;

    const request = new AbortController();
    inFlight.current = request;
    setState({ status: 'loading' });
    try {
      const [summary, events] = await Promise.all([
        getDashboard(request.signal),
        getRecentAuditEvents(request.signal).catch(() => null),
      ]);
      if (!request.signal.aborted) setState({ status: 'success', summary, events, refreshed });
    } catch (error) {
      if (request.signal.aborted) return;
      const failure = describeFailure(error);
      retryNotBefore.current = failure.kind === 'retryable' ? (failure.retryAt ?? 0) : 0;
      setState({ status: 'error', failure });
    } finally {
      if (inFlight.current === request) inFlight.current = null;
    }
  }, []);

  useEffect(() => {
    // Let React complete its development setup/cleanup cycle before opening the first request.
    const start = window.setTimeout(() => void load(), 0);
    return () => {
      window.clearTimeout(start);
      inFlight.current?.abort();
      inFlight.current = null;
      retryNotBefore.current = 0;
    };
  }, [load]);

  const retryAt =
    state.status === 'error' && state.failure.kind === 'retryable'
      ? state.failure.retryAt
      : undefined;

  useEffect(() => {
    if (retryAt === undefined) return;
    let timeout: number;

    function unlockRetry(deadline: number) {
      const remaining = deadline - Date.now();
      if (remaining > 0) {
        timeout = window.setTimeout(
          () => unlockRetry(deadline),
          Math.min(remaining, 2_147_483_647),
        );
        return;
      }
      setState((current) =>
        current.status === 'error' &&
        current.failure.kind === 'retryable' &&
        current.failure.retryAt === deadline
          ? { status: 'error', failure: { kind: 'retryable', message: current.failure.message } }
          : current,
      );
    }

    unlockRetry(retryAt);
    return () => window.clearTimeout(timeout);
  }, [retryAt]);

  return { state, retryAt, load };
}

function describeFailure(error: unknown): DashboardFailure {
  if (error instanceof InvalidDashboardResponse) {
    return { kind: 'retryable', message: 'The audit dashboard returned an invalid response.' };
  }

  if (error instanceof ApiError) {
    switch (error.status) {
      case 401:
        return {
          kind: 'session',
          message: 'Your regulator session expired. Sign in again to continue.',
        };
      case 403:
        return {
          kind: 'access',
          message: 'This account no longer has access to the audit dashboard.',
        };
      case 404:
        return { kind: 'retryable', message: 'The audit dashboard endpoint is unavailable.' };
      case 429:
        return {
          kind: 'retryable',
          message: 'The audit dashboard has received too many requests.',
          retryAt: getRetryAt(error.retryAfterSeconds),
        };
    }

    if (error.code === 'NETWORK_ERROR') {
      return {
        kind: 'retryable',
        message: 'Could not reach the audit service. Check your connection and retry.',
      };
    }
  }

  return { kind: 'retryable', message: 'The audit dashboard could not be loaded. Try again.' };
}

function getRetryAt(seconds: number | undefined): number | undefined {
  if (seconds === undefined || !Number.isFinite(seconds) || seconds <= 0) return undefined;

  const deadline = Date.now() + seconds * 1000;
  return Number.isSafeInteger(deadline) ? deadline : undefined;
}
