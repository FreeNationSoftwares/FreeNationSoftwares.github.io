import type { Metadata, Viewport } from 'next';
import { services } from '@/lib/services';
import { worldOf } from '@/lib/worlds';
import { TYPES } from '@/lib/quote';
import ServicePage from '@/components/ServicePage';

type P = { params: Promise<{ slug: string }> };
const of = (slug: string) => services.find((s) => s.slug === slug)!, SITE = 'https://freenationsoftwares.github.io';
export const dynamicParams = false;
export const generateStaticParams = () => services.map((s) => ({ slug: s.slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const s = of((await params).slug), url = `/services/${s.slug}/`, images = [{ url: `/og/s-${s.slug}.jpg`, width: 1200, height: 630 }], description = `${s.line} From $${TYPES[s.type][1]}, fixed price, full source code.`;
  return { title: `${s.title} | FreeNation Softwares`, description, alternates: { canonical: url }, openGraph: { title: s.title, description, siteName: 'FreeNation Softwares', type: 'website', url, images }, twitter: { card: 'summary_large_image', images } };
}
export async function generateViewport({ params }: P): Promise<Viewport> { return { themeColor: worldOf(of((await params).slug).world).bg }; }

export default async function Page({ params }: P) {
  const s = of((await params).slug);
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Service', name: s.title, description: s.line, url: `${SITE}/services/${s.slug}/`, areaServed: 'Worldwide', provider: { '@type': 'ProfessionalService', name: 'FreeNation Softwares', url: SITE }, offers: { '@type': 'Offer', priceCurrency: 'USD', priceSpecification: { '@type': 'PriceSpecification', minPrice: TYPES[s.type][1], priceCurrency: 'USD' } } },
    { '@type': 'FAQPage', mainEntity: s.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  ] };
  return <><ServicePage slug={s.slug} /><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} /></>;
}
