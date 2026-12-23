import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';
export default function manifest(): MetadataRoute.Manifest {
  return { name: 'FreeNation Softwares', short_name: 'FreeNation', description: 'Apps, bots and crypto products that ship.', start_url: '/', display: 'browser', background_color: '#5b41f5', theme_color: '#5b41f5', icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }] };
}
