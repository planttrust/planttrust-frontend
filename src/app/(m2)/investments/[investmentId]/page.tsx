import { Suspense } from 'react';
import type { Metadata } from 'next';
import { RequireRole } from '@/modules/m1-users/components/RequireRole';
import {
  InvestmentDetails,
  InvestmentDetailsLoading,
} from '@/modules/m2-marketplace/components/InvestmentDetails';

export const metadata: Metadata = { title: 'Investment' };

// With cacheComponents, params are only known at request time, so reading them needs Suspense.
export default function InvestmentPage({ params }: PageProps<'/investments/[investmentId]'>) {
  return (
    <RequireRole roles={['investor']}>
      <Suspense fallback={<InvestmentDetailsLoading />}>
        {params.then(({ investmentId }) => (
          <InvestmentDetails investmentId={investmentId} />
        ))}
      </Suspense>
    </RequireRole>
  );
}
