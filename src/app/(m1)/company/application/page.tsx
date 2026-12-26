import type { Metadata } from 'next';
import { ApplicationHome } from '@/modules/m1-users/components/ApplicationHome';
import { RequireRole } from '@/modules/m1-users/components/RequireRole';

export const metadata: Metadata = { title: 'Company application' };

export default function CompanyApplicationPage() {
  return (
    <RequireRole roles={['company']}>
      <ApplicationHome />
    </RequireRole>
  );
}
