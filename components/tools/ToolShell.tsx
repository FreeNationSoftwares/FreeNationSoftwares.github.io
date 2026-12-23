import { toolOf, tools } from '@/lib/tools';
import { worldOf } from '@/lib/worlds';
import { Nav } from '../Home';

export default function ToolShell({ slug, children }: { slug: string; children: React.ReactNode }) {
  const t = toolOf(slug as any), w = worldOf(t.world);
  return (
    <div className="case tool" style={{ ['--bg' as any]: w.bg, ['--ink' as any]: w.ink }}>
      <Nav bar={w.bg} />
      <main className="wrap">
        <header className="tool-h"><div><a href="/tools/" className="back">All free tools</a><h1>{t.h1}</h1><p>{t.line}</p></div><img src={`/toys/${t.world}.webp`} width={900} height={760} alt="" /></header>
        {children}
        <nav className="also" aria-label="Other tools"><h2>More free tools</h2>{tools.filter((x) => x !== t).map((x) => <a key={x.slug} href={`/tools/${x.slug}/`}>{x.name}</a>)}</nav>
      </main>
    </div>
  );
}
