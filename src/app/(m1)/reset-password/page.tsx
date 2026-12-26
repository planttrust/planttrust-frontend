import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ResetPasswordForm } from '@/modules/m1-users/components/ResetPasswordForm';

export const metadata: Metadata = { title: 'Choose a new password' };

// The token comes from the address (?token=…), which is only known at request time: Suspense.
export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetPasswordForm />
    </Suspense>
  );
}
