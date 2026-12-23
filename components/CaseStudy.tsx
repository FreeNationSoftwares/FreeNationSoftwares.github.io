'use client';

import { projects, statusLabel } from '@/lib/projects';
import { Phone } from './Screens';
import { Nav, CTA, Effects } from './UI';

export default function CaseStudy({ id }: { id: string }) {
  const i = projects.findIndex((p) => p.id === id);
  const p = projects[i] ?? projects[0];
  const next = projects[(i + 1) % projects.length];
  return (
    <>
      <Nav />
      <main style={{ ['--ac' as any]: p.accent }}>
        <section className="case-hero">
          <div className="wrap case-grid">
            <div>
              <a href="/#work" className="back">← All work</a>
              <div className="fade-in" style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                <span className="eyebrow">{p.plat} · {p.year}</span>
                <span className={`pill pill-${p.status}`}>{statusLabel[p.status].replace(/^[^A-Z]+/, '')}</span>
              </div>
              <h1 className="case-h1 grad fade-in">{p.name}</h1>
              <p className="case-kind fade-in">{p.kind}</p>
              <p className="lead fade-in">{p.desc}</p>
              {p.links.length > 0 && (
                <div className="hero-cta fade-in" style={{ justifyContent: 'flex-start' }}>
                  {p.links.map((l, k) => (<a key={l.href} href={l.href} target="_blank" rel="noopener" className={`btn ${k === 0 ? 'btn-p' : 'btn-g'}`}>{l.label} ↗</a>))}
                </div>
              )}
            </div>
            <div className="case-ph fade-in" style={{ animationDelay: '.2s' }}><Phone id={p.id} scale={0.92} /></div>
          </div>
        </section>

        <section className="wrap" style={{ paddingBottom: 40 }}>
          {p.metric && (<div className="stats rv" style={{ marginBottom: 14, gridTemplateColumns: `repeat(${p.metric.length}, 1fr)` }}>{p.metric.map((m) => (<div key={m.l}><b className="grad">{m.v}</b><span>{m.l}</span></div>))}</div>)}
          <div className="case-body">
            <div className="card rv"><h4>THE CHALLENGE</h4><p className="case-big">{p.challenge}</p></div>
            <div className="card rv"><h4>WHAT I BUILT</h4><ul className="case-list">{p.built.map((b) => (<li key={b}>{b}</li>))}</ul></div>
            <div className="card rv" style={{ gridColumn: '1 / -1' }}><h4>STACK</h4><div className="chips">{p.stack.map((s) => <span key={s}>{s}</span>)}</div></div>
          </div>
          <a href={`/work/${next.id}/`} className="card next rv">
            <div><small>NEXT PROJECT</small><b>{next.name}</b></div>
            <span className="btn btn-g">View →</span>
          </a>
        </section>
        <CTA />
      </main>
      <Effects />
    </>
  );
}
