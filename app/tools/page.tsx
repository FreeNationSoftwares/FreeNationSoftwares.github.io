import type { Metadata } from 'next';
import Tools from '@/components/tools/Tools';

export const metadata: Metadata = { title: 'Free Crypto and Telegram Tools | FreeNation Softwares', description: 'A token scam checker, an India crypto tax calculator and a Telegram bot cost calculator. Free, no sign-up.', alternates: { canonical: '/tools/' }, openGraph: { title: 'Free crypto and Telegram tools', siteName: 'FreeNation Softwares', url: '/tools/', images: [{ url: '/og/t-tools.jpg', width: 1200, height: 630 }] }, twitter: { card: 'summary_large_image', images: ['/og/t-tools.jpg'] } };
export const viewport = { themeColor: '#5b41f5' };
export default function Page() { return <Tools />; }
