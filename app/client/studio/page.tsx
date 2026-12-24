import type { Metadata } from 'next';
import Studio from '@/components/client/Studio';

export const metadata: Metadata = { title: 'Client studio | FreeNation Softwares', robots: { index: false }, referrer: 'no-referrer', alternates: { canonical: '/client/studio/' } };
export const viewport = { themeColor: '#5b41f5' };
export default function Page() { return <Studio />; }
