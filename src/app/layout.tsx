import type { Metadata, Viewport } from 'next';
import { Archivo, IBM_Plex_Mono, IBM_Plex_Sans } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';

const display = Archivo({
  subsets: ['latin'],
  variable: '--font-display',
  weight: ['600', '700'],
});

const body = IBM_Plex_Sans({
  subsets: ['latin'],
  variable: '--font-body',
  weight: ['400', '500', '600'],
});

const mono = IBM_Plex_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  weight: ['400', '500'],
});

export const metadata: Metadata = {
  title: {
    default: 'LinkMe — one handle, every link, one QR',
    template: '%s · LinkMe',
  },
  description:
    'Claim a username, add your socials, and share a single QR code that opens your profile. Built for creators who are everywhere at once.',
  metadataBase: new URL('https://linkme.app'),
};

export const viewport: Viewport = {
  themeColor: '#0B0D10',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}