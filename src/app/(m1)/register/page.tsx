import type { Metadata } from 'next';
import { RegisterForm } from '@/modules/m1-users/components/RegisterForm';

export const metadata: Metadata = { title: 'Create an account' };

export default function RegisterPage() {
  return <RegisterForm />;
}
