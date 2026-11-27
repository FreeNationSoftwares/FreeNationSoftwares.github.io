'use client';

import { projects, statusLabel } from '@/lib/projects';
import { Phone } from './Screens';
import { MenuBar, Cursor, Motion, Split } from './Chrome';
import { Contact } from './Sections';

export default function CaseStudy({ id }: { id: string }) {
  const i = projects.findIndex((p) => p.id === id);
  const p = projects[i] ?? projects[0];
  const next = projects[(i + 1) % projects.length];
  return (
    <>
      <Cursor />
      <MenuBar />
      <main className="case" style={{ ['--ac' as any]: p.accent }}>
        <section className="case-hero wrap">
          <a href="/#work" className="case-back mono">← All work</a>
          <div className="case-grid">
            <div>
              <p className="eyebrow hero-fade">{p.plat} · {p.year}</p>
              <h1 className="display case-h1">
                <span className="h-line"><span>{p.name}</span></span>
              </h1>
              <p className="case-kind hero-fade">{p.kind}</p>
              <span className={`pill pill-${p.status} hero-fade`}>{statusLabel[p.status]}</span>
              <p className="lead hero-fade" style={{ marginTop: 24 }}>{p.desc}</p>
              {p.links.length > 0 && (
                <div className="hero-cta hero-fade">
                  {p.links.map((l, k) => (<a key={l.href} href={l.href} target="_blank" rel="noopener" className={`btn ${k === 0 ? 'btn-o' : 'btn-g'}`}>{l.label} ↗</a>))}
                </div>
              )}
            </div>
            <div className="case-ph hero-fade"><div className="case-glow" /><Phone id={p.id} scale={0.95} /></div>
          </div>
        </section>

        <div className="sec-band" />

        <section className="wrap case-body">
          <div className="case-col reveal">
            <p className="eyebrow">(01) — The challenge</p>
            <p className="case-big serif">{p.challenge}</p>
          </div>
          <div className="case-col reveal">
            <p className="eyebrow">(02) — What I built</p>
            <ul className="case-list">{p.built.map((b) => (<li key={b}>{b}</li>))}</ul>
          </div>
          {p.metric && (
            <div className="case-col reveal">
              <p className="eyebrow">(03) — Results</p>
              <div className="stats" style={{ paddingTop: 20 }}>
                {p.metric.map((m) => (<div key={m.l}><b className="serif">{m.v}</b><span>{m.l}</span></div>))}
              </div>
            </div>
          )}
          <div className="case-col reveal">
            <p className="eyebrow">Stack</p>
            <div className="tags case-tags">{p.stack.map((s) => <span key={s}>{s}</span>)}</div>
          </div>
        </section>

        <section className="wrap case-next">
          <a href={`/work/${next.id}/`} className="case-next-a" style={{ ['--ac' as any]: next.accent }}>
            <small className="mono">Next project</small>
            <span className="display wipe"><Split text={next.name} /> →</span>
          </a>
          <a href="/#quote" className="btn btn-o">Start a project like this →</a>
        </section>
        <Contact />
      </main>
      <Motion home={false} />
    </>
  );
}
