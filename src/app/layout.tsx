import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Music Theory - Guitar Fretboard',
  description: 'Interactive guitar fretboard with music theory visualization',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}



