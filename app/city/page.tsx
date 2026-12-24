import type { Metadata } from 'next';
import CityPage from '@/components/city/CityPage';

const d = 'Twelve projects, twelve buildings. Drive a little car through a 3D city and visit each one.';
export const metadata: Metadata = { title: 'Project City: Drive Through My Work in 3D | FreeNation Softwares', description: d, alternates: { canonical: '/city/' }, openGraph: { title: 'Project city', description: d, siteName: 'FreeNation Softwares', url: '/city/', images: [{ url: '/og/city.jpg', width: 1200, height: 630 }] }, twitter: { card: 'summary_large_image', images: ['/og/city.jpg'] } };
export const viewport = { themeColor: '#a9dcff' };
export default function Page() { return <CityPage />; }
