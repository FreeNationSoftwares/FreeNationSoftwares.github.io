import type { MetadataRoute } from 'next';
import { projects } from '@/lib/projects';
import { services } from '@/lib/services';
import { tools } from '@/lib/tools';
import { stories } from '@/lib/stories';

export const dynamic = 'force-static';
export default function sitemap(): MetadataRoute.Sitemap {
  return ['', ...services.map((s) => `services/${s.slug}/`), 'city/', 'client/', ...stories.map((s) => `stories/${s.id}/`), 'tools/', ...tools.map((t) => `tools/${t.slug}/`), ...projects.map((p) => `work/${p.id}/`)].map((u) => ({ url: `https://freenationsoftwares.github.io/${u}`, lastModified: '2026-12-24' }));
}
