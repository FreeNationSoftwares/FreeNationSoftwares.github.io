'use client';

import { projects, statusText } from '@/lib/projects';
import { Phone, Wide } from './Screens';
import { Nav, CTA, Effects } from './UI';

export default function CaseStudy({ id }: { id: string }) {
  const i = projects.findIndex((p) => p.id === id);
  const p = projects[i] ?? projects[0];
  const next = projects[(i + 1) % projects.length];
  return (
    <>
      <Nav />
      <main>
        <section className="wrap case-hero">
          <a href="/#work" className="back">← All work</a>
          <h1 className="case-h1">{p.name}</h1>
          <div className="case-in">
            <p className="case-d">{p.desc}</p>
            <div className="case-m">
              <dl>
                <div><dt>Status</dt><dd className={`st-t s-${p.status}`}>{statusText[p.status]}</dd></div>
                <div><dt>Platform</dt><dd>{p.plat}</dd></div>
                <div><dt>Built with</dt><dd>{p.stack.join(', ')}</dd></div>
                {p.metric?.map((m) => <div key={m.l}><dt>{m.l[0].toUpperCase() + m.l.slice(1)}</dt><dd>{m.v}</dd></div>)}
              </dl>
              {p.links.length > 0 && <div className="case-b">{p.links.map((l, k) => <a key={l.href} href={l.href} target="_blank" rel="noopener" className={`btn ${k ? 'btn-g' : 'btn-p'}`}>{l.label} ↗</a>)}</div>}
            </div>
          </div>
        </section>

        <section className="wrap gal">
          {p.wide?.[0] && <div className={`g-p g-w ${p.lt ? 'lt' : ''}`} style={{ background: p.tint }}><Wide shot={p.wide[0]} alt={`${p.name} on desktop`} /></div>}
          <div className={`g-p g-m ${p.lt ? 'lt' : ''}`} style={{ background: p.tint }}>
            {p.shots ? p.shots.slice(0, 4).map((s) => <Phone key={s} shot={s} alt={`${p.name} screen`} w={250} />) : <Phone id={p.id} w={270} />}
          </div>
          {(!p.shots || p.id === 'jyotara' || p.id === 'unpass') && <p className="note">{p.id === 'unpass' ? 'App screens are previews drawn from the app’s own design, with a sample file.' : p.shots ? 'Preview screens made with the app’s own artwork.' : 'Illustration of the interface with sample data.'}</p>}
          {p.wide?.[1] && <div className={`g-p g-w ${p.lt ? 'lt' : ''}`} style={{ background: p.tint }}><Wide shot={p.wide[1]} alt={`${p.name} on desktop`} /></div>}
        </section>

        <section className="wrap case-body">
          <div className="rv"><h2>The problem</h2><p>{p.challenge}</p></div>
          <div className="rv"><h2>What I {p.status === 'dev' ? 'am building' : 'built'}</h2><ul>{p.built.map((b) => <li key={b}>{b}</li>)}</ul></div>
        </section>

        <a href={`/work/${next.id}/`} className="wrap next"><span>Next project</span><b>{next.name} →</b></a>
        <CTA />
      </main>
      <Effects />
    </>
  );
}
