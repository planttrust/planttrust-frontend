import type { Metadata } from 'next';
import { RequireRole } from '@/modules/m1-users/components/RequireRole';
import { MyInvestments } from '@/modules/m2-marketplace/components/MyInvestments';

export const metadata: Metadata = { title: 'My investments' };

export default function MyInvestmentsPage() {
  return (
    <RequireRole roles={['investor']}>
      <MyInvestments />
    </RequireRole>
  );
}
