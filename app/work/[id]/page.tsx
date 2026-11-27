import type { Metadata } from 'next';
import { projects } from '@/lib/projects';
import CaseStudy from '@/components/CaseStudy';

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const p = projects.find((x) => x.id === id);
  return {
    title: p ? `${p.name} — ${p.kind} | FreeNation Softwares` : 'FreeNation Softwares',
    description: p?.desc,
  };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CaseStudy id={id} />;
}
