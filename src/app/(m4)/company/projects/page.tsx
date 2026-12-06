import type { Metadata } from 'next';
import { RequireRole } from '@/modules/m1-users/components/RequireRole';
import { CompanyProjectsHome } from '@/modules/m4-geofencing/components/CompanyProjectsHome';

export const metadata: Metadata = { title: 'My projects' };

export default function CompanyProjectsPage() {
  return (
    <RequireRole roles={['company']}>
      <CompanyProjectsHome />
    </RequireRole>
  );
}
