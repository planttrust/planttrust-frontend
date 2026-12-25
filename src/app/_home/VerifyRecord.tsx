'use client';

import { useState, type FormEvent } from 'react';
import { verifyHash } from '@/modules/m5-audit/api';
import { TransactionLink } from '@/modules/m5-audit/components/TransactionLink';
import type { AuditVerification } from '@/modules/m5-audit/types';
import { ApiError } from '@/shared/api/client';
import { Button } from '@/shared/ui/Button';

type Result =
  | { kind: 'idle' }
  | { kind: 'checking' }
  | { kind: 'found'; record: AuditVerification }
  | { kind: 'not-found' }
  | { kind: 'invalid' }
  | { kind: 'error' };

const date = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' });

// The first record in the audit trail, seeded in every PlantTrust environment.
const EXAMPLE_ID = '5e3e93f82723ce798af13bd437ddaddd2558888dcaf80d4d8336cddeb096fd68';

/** Public check: is this record stored, and has it been anchored on the blockchain? */
export function VerifyRecord() {
  const [hash, setHash] = useState('');
  const [result, setResult] = useState<Result>({ kind: 'idle' });

  async function check(raw: string) {
    const value = raw.trim().toLowerCase();
    if (!/^[0-9a-f]{64}$/.test(value)) {
      setResult({ kind: 'invalid' });
      return;
    }
    setResult({ kind: 'checking' });
    try {
      setResult({ kind: 'found', record: await verifyHash(value) });
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) setResult({ kind: 'not-found' });
      else if (err instanceof ApiError && err.status === 400) setResult({ kind: 'invalid' });
      else setResult({ kind: 'error' });
    }
  }

  const anchoredRecord =
    result.kind === 'found' && result.record.status === 'anchored' ? result.record : null;
  const transactionHash = anchoredRecord?.txHash;

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void check(hash);
  }

  function tryExample() {
    setHash(EXAMPLE_ID);
    void check(EXAMPLE_ID);
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-2" noValidate>
      <label htmlFor="verify-hash" className="text-label">
        Record ID
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id="verify-hash"
          value={hash}
          onChange={(e) => setHash(e.target.value)}
          placeholder="64-character record ID"
          spellCheck={false}
          autoComplete="off"
          className="min-h-12 flex-1 rounded-control border border-border bg-surface px-4 py-3 font-mono text-control text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        />
        <Button type="submit" disabled={!hash.trim() || result.kind === 'checking'}>
          {result.kind === 'checking' ? 'Checking…' : 'Check record'}
        </Button>
      </div>
      <p className="text-caption text-muted">
        Don&apos;t have one?{' '}
        <button
          type="button"
          onClick={tryExample}
          disabled={result.kind === 'checking'}
          className="font-bold text-brand underline-offset-4 hover:underline"
        >
          Try an example
        </button>
      </p>
      <div aria-live="polite" className="min-h-12 text-label">
        {result.kind === 'invalid' && (
          <p className="text-red-700">A record ID is 64 characters long, using 0–9 and a–f.</p>
        )}
        {result.kind === 'not-found' && (
          <p className="text-red-700">No record with this ID was found.</p>
        )}
        {result.kind === 'error' && (
          <p className="text-red-700">
            The check couldn&apos;t be completed. Please try again in a moment.
          </p>
        )}
        {result.kind === 'found' && (
          <dl className="grid gap-1 rounded-control border border-border bg-surface p-4 font-normal">
            <div className="flex gap-2">
              <dt className="text-muted">Status:</dt>
              <dd className="font-bold text-brand">
                {result.record.status === 'anchored'
                  ? 'Anchored on the XRPL blockchain'
                  : 'Recorded, waiting to be anchored on the blockchain'}
              </dd>
            </div>
            {anchoredRecord?.anchoredAt && (
              <div className="flex gap-2">
                <dt className="text-muted">Anchored:</dt>
                <dd>{date.format(new Date(anchoredRecord.anchoredAt))}</dd>
              </div>
            )}
            {anchoredRecord?.ledgerIndex && (
              <div className="flex gap-2">
                <dt className="text-muted">Ledger:</dt>
                <dd>{anchoredRecord.ledgerIndex}</dd>
              </div>
            )}
            {transactionHash && (
              <div className="flex gap-2">
                <dt className="text-muted">Transaction:</dt>
                <dd className="min-w-0">
                  <TransactionLink hash={transactionHash} />
                </dd>
              </div>
            )}
          </dl>
        )}
      </div>
    </form>
  );
}
