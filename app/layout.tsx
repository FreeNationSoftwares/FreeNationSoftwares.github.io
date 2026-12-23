import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://freenationsoftwares.github.io'),
  title: 'FreeNation Softwares: apps, bots and crypto products that ship',
  description: 'Android apps (Flutter), Telegram bots & Mini Apps, crypto payment gateways, websites and AI automation. Get an instant estimate.',
  openGraph: {
    title: 'FreeNation Softwares: apps, bots and crypto products',
    description: 'Android apps, Telegram bots & Mini Apps, crypto products, websites and AI automation.',
    type: 'website',
    url: 'https://freenationsoftwares.github.io',
    images: [{ url: '/og.jpg', width: 1200, height: 630 }],
  },
  twitter: { card: 'summary_large_image', images: ['/og.jpg'] },
  icons: { icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' rx='14' fill='%237b6bff'/><path d='M20 46V18h24v7H28v5h14v7H28v9z' fill='%23fff'/></svg>" },
};

export const viewport: Viewport = { themeColor: '#07080a' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body><script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />{children}</body>
    </html>
  );
}
