import type { Metadata } from 'next';
import { Suspense } from 'react';
import { RequireRole } from '@/modules/m1-users/components/RequireRole';
import { VerifyEmailForm } from '@/modules/m1-users/components/VerifyEmailForm';

export const metadata: Metadata = { title: 'Verify your email' };

// Any logged-in role. Suspense: the page reads ?sent=1 from the address.
export default function VerifyEmailPage() {
  return (
    <RequireRole>
      <Suspense>
        <VerifyEmailForm />
      </Suspense>
    </RequireRole>
  );
}
