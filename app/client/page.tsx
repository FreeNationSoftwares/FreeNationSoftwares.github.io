import type { Metadata } from 'next';
import ClientPage from '@/components/client/ClientPage';

const d = 'Every client gets a private page with progress, files and payments. No account and no password.';
export const metadata: Metadata = { title: 'Client Pages: Watch Your Project Being Built | FreeNation Softwares', description: d, referrer: 'no-referrer', alternates: { canonical: '/client/' }, openGraph: { title: 'Watch your project being built', description: d, siteName: 'FreeNation Softwares', url: '/client/', images: [{ url: '/og/client.jpg', width: 1200, height: 630 }] }, twitter: { card: 'summary_large_image', images: ['/og/client.jpg'] } };
export const viewport = { themeColor: '#5b41f5' };
export default function Page() { return <ClientPage />; }
