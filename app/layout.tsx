import type { Metadata } from 'next';
import { Instrument_Serif, Space_Grotesk, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const serif = Instrument_Serif({ subsets: ['latin'], weight: '400', style: ['normal', 'italic'], variable: '--serif' });
const sans = Space_Grotesk({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--sans' });
const mono = JetBrains_Mono({ subsets: ['latin'], weight: ['400', '600'], variable: '--mono' });

export const metadata: Metadata = {
  title: 'FreeNation Softwares — Apps, bots & web products that ship',
  description: 'Android apps (Flutter), Telegram bots & Mini Apps, websites and AI automation. Live products used in 170+ countries. Get an instant estimate.',
  openGraph: {
    title: 'FreeNation Softwares — Shipped, not mocked.',
    description: 'Android apps, Telegram bots & Mini Apps, websites and AI automation.',
    type: 'website',
  },
  icons: { icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' rx='14' fill='%23ff4f1f'/><path d='M20 46V18h24v7H28v5h14v7H28v9z' fill='%23fff'/></svg>" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
