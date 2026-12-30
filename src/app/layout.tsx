import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { AuthProvider } from '@/shared/auth/AuthProvider';
import './globals.css';

const nunito = localFont({
  src: [
    { path: './fonts/nunito-400.ttf', weight: '400', style: 'normal' },
    { path: './fonts/nunito-700.ttf', weight: '700', style: 'normal' },
    { path: './fonts/nunito-800.ttf', weight: '800', style: 'normal' },
  ],
  variable: '--font-nunito',
  display: 'swap',
});

export const metadata: Metadata = {
  // Full site address, so sharing previews (Open Graph images) get absolute URLs.
  metadataBase: new URL(process.env.SITE_URL ?? 'http://localhost:3000'),
  title: { default: 'PlantTrust', template: '%s · PlantTrust' },
  description: 'Verified land investment: GPS-checked projects, escrow and on-chain proof.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${nunito.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-background font-sans text-body text-ink">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
