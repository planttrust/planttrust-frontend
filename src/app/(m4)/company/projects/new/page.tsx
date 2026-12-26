import type { Metadata } from 'next';
import { RequireRole } from '@/modules/m1-users/components/RequireRole';
import { RegisterProjectForm } from '@/modules/m4-geofencing/components/RegisterProjectForm';

export const metadata: Metadata = { title: 'Register a project' };

export default function RegisterProjectPage() {
  return (
    <RequireRole roles={['company']}>
      <RegisterProjectForm />
    </RequireRole>
  );
}
