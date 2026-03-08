import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'FlightWatch — AI Flight Price Tracker',
  description:
    'Find the cheapest one-way domestic flights. AI-powered price predictions tell you whether to book now or wait.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
