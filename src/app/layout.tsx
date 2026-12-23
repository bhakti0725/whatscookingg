import type { Metadata, Viewport } from 'next';
import { IBM_Plex_Mono, Inter, Space_Grotesk } from 'next/font/google';
import type { ReactNode } from 'react';
import './globals.css';

const display = Space_Grotesk({ subsets: ['latin'], variable: '--font-space-grotesk' });
const body = Inter({ subsets: ['latin'], variable: '--font-inter' });
const mono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-plex-mono',
});

export const metadata: Metadata = {
  title: { default: 'Pulse — Personal Trend Analyser', template: '%s · Pulse' },
  description:
    'Log your Instagram posts and results, and see which formats, posting times and hashtags actually work for you.',
};

export const viewport: Viewport = { themeColor: '#16151c', colorScheme: 'dark' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
