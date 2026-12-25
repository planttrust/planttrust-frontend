'use client';

import { useRef, useState } from 'react';
import { ApiError } from '@/shared/api/client';
import { useAuth } from '@/shared/auth/AuthProvider';
import { Button } from '@/shared/ui/Button';
import { cancelInvestment, commitInvestment } from '../api';
import { formatDateTime, formatLkr } from '../format';
import { useNow, type Notice } from '../hooks';
import { allowedActions, investmentErrorMessage, isExpired, stateLabel } from '../investment';
import type { EscrowState, Investment } from '../types';

export function StateBadge({ state, expired }: { state: EscrowState; expired?: boolean }) {
  const muted = expired || state === 'CANCELLED';
  return (
    <span
      className={`w-fit rounded-full px-2.5 py-0.5 text-caption font-bold whitespace-nowrap ${
        muted ? 'bg-background text-muted' : 'bg-tint text-brand'
      }`}
    >
      {expired ? 'Reservation expired' : stateLabel[state]}
    </span>
  );
}

export function NoticeMessage({ notice }: { notice: Notice | null }) {
  // The live region stays in the page, so screen readers hear messages added to it.
  return (
    <div aria-live="polite">
      {notice && (
        <p
          className={`rounded-control px-4 py-3 text-label ${
            notice.tone === 'error' ? 'bg-red-50 text-red-700' : 'bg-tint text-brand'
          }`}
        >
          {notice.text}
        </p>
      )}
    </div>
  );
}

function timeLeft(expiresAt: string, now: number): string {
  const seconds = Math.max(0, Math.ceil((Date.parse(expiresAt) - now) / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

type Action = 'commit' | 'cancel';

const committedNotice: Partial<Record<EscrowState, string>> = {
  LOCKED: 'Your investment is locked in escrow.',
  COMMITTED:
    'Your investment is committed. It couldn’t be locked yet because the project isn’t open for locking.',
};

interface Props {
  investment: Investment;
  /** Show the result of an action. */
  onNotice: (notice: Notice | null) => void;
  /** Load the investment(s) again: called after every action, successful or not. */
  onChanged: () => void;
}

/**
 * The reservation countdown and the buttons the backend allows for this investment. Committing and
 * cancelling both ask for a second click.
 */
export function InvestmentControls({ investment, onNotice, onChanged }: Props) {
  const { refresh } = useAuth();
  const now = useNow(investment.state === 'PENDING');
  const [confirming, setConfirming] = useState<Action | null>(null);
  const [busy, setBusy] = useState(false);
  const sending = useRef(false);

  const expired = isExpired(investment, now);
  const can = allowedActions(investment, now);
  const amount = formatLkr(investment.amount);

  async function run(action: Action) {
    if (sending.current) return;
    sending.current = true;
    setBusy(true);
    onNotice(null);
    try {
      if (action === 'commit') {
        const { state } = await commitInvestment(investment.id);
        onNotice({ tone: 'success', text: committedNotice[state] ?? 'Your investment changed.' });
      } else {
        await cancelInvestment(investment.id);
        onNotice({ tone: 'success', text: `Your investment of ${amount} was cancelled.` });
      }
    } catch (err) {
      onNotice({ tone: 'error', text: investmentErrorMessage(err) });
      if (err instanceof ApiError && err.status === 401) void refresh();
    } finally {
      sending.current = false;
      setBusy(false);
      setConfirming(null);
      onChanged();
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {investment.state === 'PENDING' && investment.expiresAt && (
        <p className="text-caption text-muted">
          {expired ? (
            <>
              This reservation expired on {formatDateTime(investment.expiresAt)}. Make a new
              investment to continue.
            </>
          ) : (
            <>
              Reserved until {formatDateTime(investment.expiresAt)} (
              <span className="font-bold text-ink">{timeLeft(investment.expiresAt, now)} left</span>
              ). Commit before then.
            </>
          )}
        </p>
      )}

      {confirming && (can.commit || can.cancel) ? (
        <div className="flex flex-col gap-3 rounded-control border border-border p-4">
          <p className="text-body text-ink">
            {confirming === 'commit'
              ? `Commit ${amount}? Once it is locked in escrow, only an administrator can cancel it.`
              : `Cancel your investment of ${amount}? This can’t be undone.`}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button disabled={busy} onClick={() => void run(confirming)}>
              {busy ? 'Working…' : confirming === 'commit' ? 'Yes, commit' : 'Yes, cancel it'}
            </Button>
            <Button variant="secondary" disabled={busy} onClick={() => setConfirming(null)}>
              Go back
            </Button>
          </div>
        </div>
      ) : (
        (can.commit || can.retryLock || can.cancel) && (
          <div className="flex flex-wrap gap-2">
            {can.commit && (
              <Button disabled={busy} onClick={() => setConfirming('commit')}>
                Commit investment
              </Button>
            )}
            {can.retryLock && (
              <Button disabled={busy} onClick={() => void run('commit')}>
                {busy ? 'Working…' : 'Try locking again'}
              </Button>
            )}
            {can.cancel && (
              <Button variant="secondary" disabled={busy} onClick={() => setConfirming('cancel')}>
                Cancel investment
              </Button>
            )}
          </div>
        )
      )}
    </div>
  );
}

/** Amount and status on one line; the status follows the reservation clock. */
export function InvestmentSummary({ investment }: { investment: Investment }) {
  const now = useNow(investment.state === 'PENDING');
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className="text-label text-ink">{formatLkr(investment.amount)}</span>
      <StateBadge state={investment.state} expired={isExpired(investment, now)} />
    </div>
  );
}
