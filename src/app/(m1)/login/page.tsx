import type { Metadata } from 'next';
import { LoginForm } from '@/modules/m1-users/components/LoginForm';

export const metadata: Metadata = { title: 'Log in' };

export default function LoginPage() {
  return <LoginForm />;
}
