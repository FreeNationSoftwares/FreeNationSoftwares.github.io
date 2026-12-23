'use client';

import { useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import { projects, statusText, EMAIL } from '@/lib/projects';
import { worldOf } from '@/lib/worlds';
import { services } from '@/lib/services';
import { TYPES, estimate } from '@/lib/quote';
import { use3d } from '@/lib/use3d';
import Safe from './Safe';
import Real from './Real';
import { Nav } from './Home';
import { TRY } from './CaseStudy';
import type { Act } from './world/kit';

const Solo = dynamic(() => import('./world/Stage').then((m) => m.Solo), { ssr: false });
const get = (id: string) => projects.find((p) => p.id === id)!;

export default function ServicePage({ slug }: { slug: string }) {
  const s = services.find((x) => x.slug === slug)!, w = worldOf(s.world), act = useRef<Act>({ t: 999 }), { on: gl, ready, off, fail, lost, done } = use3d();
  useEffect(() => { document.documentElement.style.background = w.bg; }, [w]);
  useEffect(() => { if (!ready || matchMedia('(prefers-reduced-motion: reduce)').matches) return; const h = setTimeout(() => { act.current.t = 0; }, 700); return () => clearTimeout(h); }, [ready]);
  const demo = s.demo ? TRY[s.demo] : null, Demo = demo?.[1], { wk } = estimate(s.type, []), others = services.filter((x) => x !== s);
  return (
    <div className="case svc" style={{ ['--bg' as any]: w.bg, ['--ink' as any]: w.ink }}>
      <Nav bar={w.bg} />
      <main>
        <section className="case-top">
          <div className={`show ${ready ? 'in' : ''}`}>{gl && <Safe onFail={fail}><Solo id={s.world} act={act} onReady={done} onLost={lost} /></Safe>}</div>
          {off && <img className="show-p" src={`/toys/${s.world}.webp`} width={900} height={760} alt="" />}
          <div className="wrap"><div className="tx">
            <a href="/#services" className="back">All services</a>
            <h1>{s.h1}</h1>
            <p>From ${TYPES[s.type][1]}, usually {wk} to {wk + 1} weeks.</p>
            <div className="acts"><a className="btn btn-p" href={`/?type=${s.type}#quote`}>Price yours</a><a className="btn btn-g" href={`mailto:${EMAIL}?subject=${encodeURIComponent(s.name + ' project')}`}>Email me</a></div>
          </div></div>
        </section>
        <div className="wrap case-b">
          <p className="case-d">{s.intro}</p>
          <section><h2 className="h2 h2s">What you get</h2><ul className="gets">{s.get.map((x) => <li key={x}>{x}</li>)}</ul></section>
          {Demo && <section><h2 className="h2 h2s">{demo![0]}</h2><Safe instead={<p>This demo could not load. Refresh the page to try again.</p>}><Demo /></Safe></section>}
          <section>
            <h2 className="h2 h2s">Work that proves it</h2>
            {s.film && <div className="prf-f"><Real id={s.film} name={get(s.film).name} label={`Watch ${get(s.film).name} running`} /></div>}
            <div className="prf">{s.proof.map((id) => { const p = get(id), x = worldOf(id); return <a key={id} href={`/work/${id}/`} style={{ ['--bg' as any]: x.bg, ['--ink' as any]: x.ink }}><img src={`/toys/${id}.webp`} width={900} height={760} alt="" loading="lazy" /><div><h3>{p.name}</h3><p>{p.kind}</p><b>{statusText[p.status]}</b></div></a>; })}</div>
          </section>
          <section className="faq-g"><h2 className="h2 h2s">Before you ask</h2><div className="faq">{s.faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></section>
          <section className="ask"><h2 className="h2">Tell me what you need.</h2><p>You get a clear plan and a fixed quote within 24 hours.</p><div className="acts"><a className="btn btn-p" href={`/?type=${s.type}#quote`}>Price yours</a><a className="btn btn-g" href="/#contact">Contact me</a></div></section>
          <nav className="also" aria-label="Other services"><h2>Other services</h2>{others.map((o) => <a key={o.slug} href={`/services/${o.slug}/`}>{o.name}</a>)}</nav>
        </div>
      </main>
    </div>
  );
}
