import type { Metadata, Viewport } from 'next';
import { stories } from '@/lib/stories';
import { worldOf } from '@/lib/worlds';
import StoryPage from '@/components/stories/StoryPage';

type P = { params: Promise<{ id: string }> };
const of = (id: string) => stories.find((s) => s.id === id)!, SITE = 'https://freenationsoftwares.github.io';
export const dynamicParams = false;
export const generateStaticParams = () => stories.map((s) => ({ id: s.id }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const s = of((await params).id), url = `/stories/${s.id}/`, images = [{ url: `/og/st-${s.id}.jpg`, width: 1200, height: 630 }];
  return { title: `${s.seo} | FreeNation Softwares`, description: s.lead, alternates: { canonical: url }, openGraph: { title: s.title, description: s.lead, siteName: 'FreeNation Softwares', type: 'article', url, images }, twitter: { card: 'summary_large_image', images } };
}
export async function generateViewport({ params }: P): Promise<Viewport> { return { themeColor: worldOf((await params).id).bg }; }
export default async function Page({ params }: P) {
  const s = of((await params).id), org = { '@type': 'Organization', name: 'FreeNation Softwares', url: SITE };
  const ld = { '@context': 'https://schema.org', '@type': 'Article', headline: s.title, description: s.lead, image: `${SITE}/og/st-${s.id}.jpg`, datePublished: '2026-12-24', author: org, publisher: org, mainEntityOfPage: `${SITE}/stories/${s.id}/` };
  return <><StoryPage id={s.id} /><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} /></>;
}
