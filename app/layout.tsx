import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ULTRON — Personal AI',
  description: 'Your personal voice AI assistant.',
  appleWebApp: { capable: true, statusBarStyle: 'black-translucent', title: 'ULTRON' },
  manifest: '/manifest.json',
};

export const viewport: Viewport = {
  themeColor: '#08090d',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
