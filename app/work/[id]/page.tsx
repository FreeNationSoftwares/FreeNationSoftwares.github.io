import type { Metadata, Viewport } from 'next';
import { projects } from '@/lib/projects';
import { worldOf } from '@/lib/worlds';
import CaseStudy from '@/components/CaseStudy';

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const p = projects.find((x) => x.id === id)!, title = `${p.name}: ${p.kind} | FreeNation Softwares`, description = worldOf(id).line, images = [{ url: `/og/${id}.jpg`, width: 1200, height: 630 }];
  return { title, description, alternates: { canonical: `/work/${id}/` }, openGraph: { title: `${p.name}: ${p.kind}`, description, siteName: 'FreeNation Softwares', type: 'article', url: `/work/${id}/`, images }, twitter: { card: 'summary_large_image', images } };
}

export async function generateViewport({ params }: { params: Promise<{ id: string }> }): Promise<Viewport> {
  return { themeColor: worldOf((await params).id).bg };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CaseStudy id={id} />;
}
