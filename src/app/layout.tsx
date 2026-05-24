import type { Metadata } from 'next';
import { Space_Grotesk, Inter } from 'next/font/google';
import 'reactflow/dist/style.css';
import './globals.css';
import { Toaster } from 'sonner';

const displayFont = Space_Grotesk({ subsets: ['latin'], variable: '--font-display' });
const bodyFont = Inter({ subsets: ['latin'], variable: '--font-body' });

export const metadata: Metadata = {
  title: 'Subtext',
  description: 'A cinematic collaborative workspace for actors to map character dynamics and story structure.'
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${displayFont.variable} ${bodyFont.variable}`}>
      <body className="font-[var(--font-body)] antialiased">
        <div className="pointer-events-none fixed inset-0 subtext-grid opacity-[0.26]" />
        <div className="pointer-events-none fixed inset-x-0 top-0 h-[420px] bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.1),transparent_55%)]" />
        <main className="relative z-10 mx-auto flex min-h-screen w-full max-w-[1600px] flex-col px-4 py-4 sm:px-6 lg:px-8">
          {children}
        </main>
        <Toaster richColors theme="dark" position="top-right" />
      </body>
    </html>
  );
}