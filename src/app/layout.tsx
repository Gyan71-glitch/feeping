import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-sans',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: 'FeePing — Zero-Commission UPI Fee Collector & WhatsApp Reminders for India',
  description:
    'Collect monthly fees via amount-locked UPI QR codes, send 1-tap Hindi/Hinglish/English WhatsApp reminders, and issue instant PDF receipts for Indian PGs, Libraries, Gyms, and Coaching Centers.',
  keywords: [
    'UPI fee collector India',
    'PG rent reminder WhatsApp',
    'reading library management software India',
    'gym fee reminder UPI QR',
    'coaching fee receipt generator',
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen bg-canvas font-sans text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
