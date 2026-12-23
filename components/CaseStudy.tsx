'use client';

import { projects, statusText } from '@/lib/projects';
import { Phone, Wide } from './Screens';
import { Nav, CTA, Effects } from './UI';

export default function CaseStudy({ id }: { id: string }) {
  const i = projects.findIndex((p) => p.id === id);
  const p = projects[i] ?? projects[0];
  const next = projects[(i + 1) % projects.length];
  const all = p.shots ?? [];
  const rows = all.length > 4 ? [all.slice(0, 3), all.slice(3)] : [all];
  return (
    <>
      <Nav />
      <main>
        <section className="wrap case-hero">
          <a href="/#work" className="back">← All work</a>
          <h1 className="case-h1" data-vt style={{ viewTransitionName: 'title' }}>{p.name}</h1>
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
          {p.cat[0] !== 'apps' && p.wide?.[0] && <div className={`g-p g-w ${p.lt ? 'lt' : ''}`} style={{ background: p.tint }}><Wide shot={p.wide[0]} alt={`${p.name} on desktop`} /></div>}
          {rows.map((r) => (
            <div key={r[0]} className={`g-p g-m ${p.lt ? 'lt' : ''}`} style={{ background: p.tint }}>
              {r.map((s) => <Phone key={s} shot={s} alt={`${p.name} screen`} w={250} eager={r === rows[0]} />)}
            </div>
          ))}
          {p.cat[0] === 'apps' && p.wide?.[0] && <div className={`g-p g-w ${p.lt ? 'lt' : ''}`} style={{ background: p.tint }}><Wide shot={p.wide[0]} alt={`${p.name} on desktop`} /></div>}
          {p.wide?.[1] && <div className={`g-p g-w ${p.lt ? 'lt' : ''}`} style={{ background: p.tint }}><Wide shot={p.wide[1]} alt={`${p.name} on desktop`} /></div>}
          {p.note && <p className="note">{p.note}</p>}
        </section>

        <section className="wrap case-body">
          <div className="rv"><h2>The problem</h2><p>{p.challenge}</p></div>
          <div className="rv"><h2>What I {p.status === 'dev' ? 'am building' : 'built'}</h2><ul>{p.built.map((b) => <li key={b}>{b}</li>)}</ul></div>
        </section>

        <div className="wrap">
          <a href={`/work/${next.id}/`} className="next" style={{ background: next.tint }} data-lt={next.lt ? '' : undefined}>
            <div><span>Next project</span><b>{next.name}</b><p>{next.kind}</p></div>
            <div className="next-v">{next.shots?.slice(0, 2).map((s) => <Phone key={s} shot={s} w={200} />)}</div>
          </a>
        </div>
        <CTA />
      </main>
      <Effects />
    </>
  );
}
