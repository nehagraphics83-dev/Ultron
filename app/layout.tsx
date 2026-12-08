import type { Metadata, Viewport } from 'next';
import './globals.css';
import './orb.css';
import OrbWidget from '../components/OrbWidget';

export const metadata: Metadata = {
  title: 'ULTRON — Personal AI',
  description: 'Your personal voice AI assistant and creator studio.',
  appleWebApp: { capable: true, statusBarStyle: 'black-translucent', title: 'ULTRON' },
  manifest: '/manifest.json',
};

export const viewport: Viewport = {
  themeColor: '#08090d',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}<OrbWidget /></body></html>;
}
