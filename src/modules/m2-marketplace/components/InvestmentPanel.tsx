'use client';

import Link from 'next/link';
import { useRef, useState, type FormEvent } from 'react';
import { ApiError } from '@/shared/api/client';
import { useAuth } from '@/shared/auth/AuthProvider';
import { Button, buttonClasses } from '@/shared/ui/Button';
import { Field } from '@/shared/ui/Field';
import { createInvestment, listMyInvestments } from '../api';
import { formatLkr } from '../format';
import { useNotice, useResource } from '../hooks';
import { investmentErrorMessage, parseAmount, remainingFunding } from '../investment';
import type { Listing } from '../types';
import { InvestmentControls, InvestmentSummary, NoticeMessage } from './InvestmentParts';

interface Props {
  listing: Listing;
  /** Load the project again, so its funding progress is current. */
  onFundingChanged: () => void;
}

/**
 * The investing part of the project overview. Investors get the form and their investments in this
 * project, visitors a login prompt, and other accounts nothing.
 */
export function InvestmentPanel({ listing, onFundingChanged }: Props) {
  const { user, status } = useAuth();

  if (status === 'loading') {
    return (
      <p role="status" className="text-caption text-muted">
        Checking your session…
      </p>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-start gap-3 rounded-control bg-tint p-4">
        <p className="text-body text-ink">Sign in with an investor account to invest.</p>
        <div className="flex flex-wrap gap-2">
          <Link href="/login" className={buttonClasses('primary')}>
            Sign in
          </Link>
          <Link href="/register" className={buttonClasses('secondary')}>
            Create an account
          </Link>
        </div>
      </div>
    );
  }

  if (user.role !== 'investor') return null;

  // Keyed by account, so one investor never sees what was loaded for another.
  return <InvestorPanel key={user.id} listing={listing} onFundingChanged={onFundingChanged} />;
}

function InvestorPanel({ listing, onFundingChanged }: Props) {
  const { refresh } = useAuth();
  const { state, reload, retry } = useResource(listMyInvestments);
  const [notice, setNotice] = useNotice();
  const [text, setText] = useState('');
  const [fieldError, setFieldError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const sending = useRef(false);

  const remaining = remainingFunding(listing);
  // Cancelled investments stay on My investments, not here.
  const mine =
    state.kind === 'ready'
      ? state.data.filter((i) => i.projectId === listing.projectId && i.state !== 'CANCELLED')
      : [];

  function changed() {
    reload();
    onFundingChanged();
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current) return;
    setNotice(null);
    const parsed = parseAmount(text, remaining);
    setFieldError(parsed.error);
    if (parsed.amount === undefined) return;

    sending.current = true;
    setBusy(true);
    try {
      await createInvestment(listing.projectId, parsed.amount);
      setText('');
      setNotice({
        tone: 'success',
        text: `${formatLkr(parsed.amount)} was reserved. Commit it before the reservation ends to complete your investment.`,
      });
    } catch (err) {
      setNotice({ tone: 'error', text: investmentErrorMessage(err) });
      if (err instanceof ApiError && err.status === 401) void refresh();
    } finally {
      sending.current = false;
      setBusy(false);
      // Also after a failure: the answer may have been lost after the reservation was made.
      changed();
    }
  }

  return (
    <div className="flex flex-col gap-4 border-t border-border pt-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-label text-ink">Your investment</h3>
        <Link href="/investments" className="text-label text-brand hover:underline">
          My investments
        </Link>
      </div>

      <NoticeMessage notice={notice} />

      {state.kind === 'loading' && (
        <p role="status" className="text-caption text-muted">
          Loading your investments…
        </p>
      )}

      {state.kind === 'error' && (
        <div role="alert" className="flex flex-col items-start gap-2">
          <p className="text-body text-red-700">
            Your investments can’t be loaded, so investing is paused.
          </p>
          <Button variant="secondary" onClick={retry}>
            Try again
          </Button>
        </div>
      )}

      {state.kind === 'ready' && (
        <>
          {mine.length > 0 && (
            <ul aria-label="Your investments in this project" className="flex flex-col gap-3">
              {mine.map((investment) => (
                <li
                  key={investment.id}
                  className="flex flex-col gap-3 rounded-control border border-border p-4"
                >
                  <InvestmentSummary investment={investment} />
                  <InvestmentControls
                    investment={investment}
                    onNotice={setNotice}
                    onChanged={changed}
                  />
                  <Link
                    href={`/investments/${encodeURIComponent(investment.id)}`}
                    className="w-fit text-caption font-bold text-brand hover:underline"
                  >
                    View details
                  </Link>
                </li>
              ))}
            </ul>
          )}

          {listing.status === 'open' && remaining > 0 ? (
            <form onSubmit={onSubmit} noValidate className="flex flex-col gap-3">
              <Field
                label="Amount to invest (LKR)"
                inputMode="decimal"
                autoComplete="off"
                value={text}
                onChange={(e) => {
                  setText(e.target.value);
                  setFieldError(undefined);
                }}
                error={fieldError}
                hint={`Up to ${formatLkr(remaining)}. Other investors’ reservations may lower this.`}
              />
              <Button type="submit" disabled={busy}>
                {busy ? 'Reserving…' : 'Reserve investment'}
              </Button>
              <p className="text-caption text-muted">
                A reservation holds your amount for 30 minutes while you decide whether to commit
                it. Escrow is simulated: no real money moves.
              </p>
            </form>
          ) : (
            <p className="rounded-control bg-tint px-4 py-3 text-caption text-ink">
              This project is fully funded and isn’t taking new investments.
            </p>
          )}
        </>
      )}
    </div>
  );
}
