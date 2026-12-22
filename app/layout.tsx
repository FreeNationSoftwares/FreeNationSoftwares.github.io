import type { Metadata, Viewport } from 'next';
import '@fontsource/instrument-serif/latin-400.css';
import '@fontsource/instrument-serif/latin-400-italic.css';
import '@fontsource/space-grotesk/latin-400.css';
import '@fontsource/space-grotesk/latin-500.css';
import '@fontsource/space-grotesk/latin-600.css';
import '@fontsource/space-grotesk/latin-700.css';
import '@fontsource/jetbrains-mono/latin-400.css';
import '@fontsource/jetbrains-mono/latin-600.css';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://freenationsoftwares.github.io'),
  title: 'FreeNation Softwares — Apps, bots, crypto & web products that ship',
  description: 'Android apps (Flutter), Telegram bots & Mini Apps, crypto payment gateways, websites and AI automation. Live products used in 170+ countries. Get an instant estimate.',
  openGraph: {
    title: 'FreeNation Softwares — Shipped, not mocked.',
    description: 'Android apps, Telegram bots & Mini Apps, crypto products, websites and AI automation.',
    type: 'website',
    url: 'https://freenationsoftwares.github.io',
  },
  icons: { icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' rx='14' fill='%23ff4f1f'/><path d='M20 46V18h24v7H28v5h14v7H28v9z' fill='%23fff'/></svg>" },
};

export const viewport: Viewport = { themeColor: '#efe9dd' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
