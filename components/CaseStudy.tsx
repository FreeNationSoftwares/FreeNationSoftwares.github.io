'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { projects, statusText } from '@/lib/projects';
import { worlds, worldOf } from '@/lib/worlds';
import { use3d } from '@/lib/use3d';
import Safe from './Safe';
import { Nav } from './Home';
import type { Act } from './world/kit';
import Real, { FILMS } from './Real';
import { stories } from '@/lib/stories';

const Solo = dynamic(() => import('./world/Stage').then((m) => m.Solo), { ssr: false });
const Invasion = dynamic(() => import('./Invasion'), { ssr: false });
const Cricket = dynamic(() => import('./Cricket')), Checkout = dynamic(() => import('./Checkout')), Scan = dynamic(() => import('./Scan')), Forward = dynamic(() => import('./Forward'));
/* working pieces of the real products */
export const TRY: Record<string, [string, React.ComponentType]> = { bouncer: ['Bat an over yourself', Cricket], cryptora: ['Be the customer for a minute', Checkout], rugguard: ['Scan a coin before you buy it', Scan], autoforward: ['Post something and see what comes out', Forward] };

export default function CaseStudy({ id }: { id: string }) {
  const p = projects.find((x) => x.id === id)!, w = worldOf(id), i = worlds.indexOf(w), n = worlds[(i + 1) % worlds.length], np = projects.find((x) => x.id === n.id)!;
  const act = useRef<Act>({ t: 999 }), { on: gl, ready, off, fail, lost, done } = use3d(), [war, setWar] = useState(false), demo = TRY[id], game = id === 'laserblitz';
  useEffect(() => { document.documentElement.style.background = w.bg; }, [w]);
  useEffect(() => { if (!ready || matchMedia('(prefers-reduced-motion: reduce)').matches) return; const h = setTimeout(() => { act.current.t = 0; }, 700); return () => clearTimeout(h); }, [ready]);
  const Demo = demo?.[1];
  return (
    <div className="case" style={{ ['--bg' as any]: w.bg, ['--ink' as any]: w.ink }}>
      <Nav bar={w.bg} />
      <main>
        <section className="case-top">
          <div className={`show ${ready ? 'in' : ''}`}>{gl && <Safe onFail={fail}><Solo id={id} act={act} onReady={done} onLost={lost} /></Safe>}</div>
          {off && <img className="show-p" src={`/toys/${id}.webp`} width={900} height={760} alt="" />}
          <div className="wrap"><div className="tx">
            <a href={`/#${id}`} className="back">All projects</a>
            <h1>{p.name}</h1>
            <p>{p.kind}.{!off && ' Drag the model to turn it.'}</p>
            <div className="acts"><button className="btn btn-p" onClick={() => (game ? setWar(true) : (act.current.t = 0))}>{w.verb}</button>{FILMS.includes(id) && <Real id={id} name={p.name} />}{p.links.map((l) => <a key={l.href} className="btn btn-g" href={l.href} target="_blank" rel="noopener">{l.label}</a>)}</div>
          </div></div>
        </section>
        <div className="wrap case-b">
          <p className="case-d">{p.desc}</p>
          {Demo && <section><h2 className="h2" style={{ fontSize: 'clamp(32px, 4vw, 58px)', marginBottom: 28 }}>{demo[0]}</h2><Safe instead={<p>This demo could not load. Refresh the page to try again.</p>}><Demo /></Safe></section>}
          <div className="two">
            <section><h2>The problem</h2><p>{p.challenge}</p><dl className="facts"><dt>Status</dt><dd>{statusText[p.status]}</dd><dt>Platform</dt><dd>{p.plat}</dd><dt>Built with</dt><dd>{p.stack.join(', ')}</dd>{p.metric?.map((m) => <div key={m.l} style={{ display: 'contents' }}><dt>{m.l[0].toUpperCase() + m.l.slice(1)}</dt><dd>{m.v}</dd></div>)}</dl></section>
            <section><h2>What I {p.status === 'dev' ? 'am building' : 'built'}</h2><ul>{p.built.map((b) => <li key={b}>{b}</li>)}</ul></section>
          </div>
          <div className="acts"><a className="btn btn-p" href="/#contact">Build something like this with me</a>{stories.some((s) => s.id === id) && <a className="btn btn-g" href={`/stories/${id}/`}>Read how it was built</a>}</div>
          <a className="next" href={`/work/${n.id}/`} style={{ ['--bg' as any]: n.bg, ['--ink' as any]: n.ink }}><div><span>Next</span><b>{np.name}</b></div><img src={`/toys/${n.id}.webp`} width={900} height={760} alt="" loading="lazy" /></a>
        </div>
      </main>
      {war && <Safe onFail={() => setWar(false)}><Invasion onClose={() => setWar(false)} /></Safe>}
    </div>
  );
}
