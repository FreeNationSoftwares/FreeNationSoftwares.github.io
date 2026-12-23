import type { Metadata } from 'next';
import { toolOf } from './tools';
export function toolMeta(slug: string): Metadata {
  const t = toolOf(slug as any), url = `/tools/${slug}/`, images = [{ url: `/og/t-${slug}.jpg`, width: 1200, height: 630 }], description = `${t.line} Free, no sign-up.`;
  return { title: `${t.title} | FreeNation Softwares`, description, alternates: { canonical: url }, openGraph: { title: t.title, description, siteName: 'FreeNation Softwares', type: 'website', url, images }, twitter: { card: 'summary_large_image', images } };
}
