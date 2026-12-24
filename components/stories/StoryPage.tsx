import { stories } from '@/lib/stories';
import { projects } from '@/lib/projects';
import { worldOf } from '@/lib/worlds';
import { Nav } from '../Home';
import { Match, Short, Journey } from './Bits';

export default function StoryPage({ id }: { id: string }) {
  const s = stories.find((x) => x.id === id)!, w = worldOf(id), p = projects.find((x) => x.id === id)!, Bit = { cryptora: Match, autoforward: Short, unpass: Journey }[id]!;
  return (
    <div className="case story" style={{ ['--bg' as any]: w.bg, ['--ink' as any]: w.ink }}>
      <Nav bar={w.bg} />
      <main className="wrap">
        <header className="tool-h"><div><a href={`/work/${id}/`} className="back">{p.name}</a><h1>{s.title}</h1></div><img src={`/toys/${id}.webp`} width={900} height={760} alt="" /></header>
        <p className="case-d">{s.lead}</p>
        <dl className="st-f">{s.facts.map(([v, l]) => <div key={l}><dt>{l}</dt><dd>{v}</dd></div>)}</dl>
        {s.parts.map((x) => (
          <section key={x.h} className="st-p"><h2>{x.h}</h2><div>
            {x.p.map((t) => <p key={t}>{t}</p>)}
            {x.list && <ul>{x.list.map(([a, b]) => <li key={a}><h3>{a}</h3><p>{b}</p></li>)}</ul>}
            {x.demo && <Bit />}
          </div></section>))}
        <section className="st-p"><h2>Key dates</h2><ol className="st-d">{s.dates.map(([d, t], i) => <li key={i}><b>{d}</b><span>{t}</span></li>)}</ol></section>
        <section className="ask"><h2 className="h2">Have something hard to build?</h2><div className="acts"><a className="btn btn-p" href="/#contact">Tell me about it</a><a className="btn btn-g" href={`/work/${id}/`}>See {p.name}</a></div></section>
        <nav className="also" aria-label="More stories"><h2>More stories</h2>{stories.filter((x) => x !== s).map((x) => <a key={x.id} href={`/stories/${x.id}/`}>{x.title}</a>)}</nav>
      </main>
    </div>
  );
}
