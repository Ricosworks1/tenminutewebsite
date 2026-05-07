import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '10MinuteWebsite — Build a Professional Website in 10 Minutes',
  description: 'AI-powered website builder. Describe your business, Claude builds the site. Pay once, download, done.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
