import type { Metadata } from 'next';
import { RequireRole } from '@/modules/m1-users/components/RequireRole';
import { RegulatorHome } from '@/modules/m5-audit/components/RegulatorHome';

export const metadata: Metadata = { title: 'Trust & audit overview' };

export default function RegulatorPage() {
  return (
    <RequireRole roles={['regulator']}>
      <RegulatorHome />
    </RequireRole>
  );
}
