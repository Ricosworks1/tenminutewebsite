import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'TenMinuteCV — Build a Professional CV in 10 Minutes',
  description: 'AI-powered CV and cover letter builder. Just describe yourself, we handle the rest.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
