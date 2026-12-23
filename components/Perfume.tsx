'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import '@fontsource-variable/bodoni-moda/wght.css';

const Scene = dynamic(() => import('./PerfumeScene'), { ssr: false });

/* times and notes come from Sillage's own catalogue entry for Oud Kesar */
const ACTS = [
  { at: 0, h: 'You can’t smell a website.', p: 'So Sillage shows you the scent instead. Scroll to open the bottle.' },
  { at: 0.2, h: 'Saffron and cardamom.', p: 'The bright notes come out first. They are gone within the hour.' },
  { at: 0.46, h: 'Rose and dark oud.', p: 'The real character of the perfume, and what people notice when they hug you.' },
  { at: 0.7, h: 'Amber and leather.', p: 'What is still on your collar in the evening.' },
];

export default function Perfume() {
  const box = useRef<HTMLElement>(null), progress = useRef(0);
  const [near, setNear] = useState(false), [on, setOn] = useState(false), [ready, setReady] = useState(false), [act, setAct] = useState(0), [still, setStill] = useState(false);
  const done = useCallback(() => setReady(true), []);
  useEffect(() => {
    const el = box.current!, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let gl = false;
    try { const c = document.createElement('canvas'); gl = !!(c.getContext('webgl2') || c.getContext('webgl')); } catch {}
    if (calm) { setStill(true); progress.current = 0.6; setAct(2); }
    const a = new IntersectionObserver(([e]) => { if (e.isIntersecting && gl) { setNear(true); a.disconnect(); } }, { rootMargin: '1200px' });
    const b = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { rootMargin: '80px' });
    a.observe(el); b.observe(el);
    const f = () => {
      if (calm) return;
      const r = el.getBoundingClientRect(), v = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
      progress.current = v; let i = 0; ACTS.forEach((x, k) => { if (v >= x.at) i = k; }); setAct(i);
    };
    f(); addEventListener('scroll', f, { passive: true }); addEventListener('resize', f);
    return () => { a.disconnect(); b.disconnect(); removeEventListener('scroll', f); removeEventListener('resize', f); };
  }, []);
  return (
    <section ref={box} className={`pf ${still ? 'still' : ''}`} data-tint="#4a2414" aria-label="Sillage, a perfume store">
      <div className="pf-in">
        <div className={`pf-3d ${ready ? 'in' : ''}`} aria-hidden="true">{near && <Scene progress={progress} active={on} onReady={done} />}</div>
        <div className="wrap pf-t">
          <div className="pf-a">{ACTS.map((a, i) => <div key={a.h} className={i === act ? 'on' : i < act ? 'was' : ''} aria-hidden={i !== act}><h3>{a.h}</h3><p>{a.p}</p></div>)}</div>
          <a href="/work/sillage/" className="btn btn-g">See the Sillage store</a>
        </div>
      </div>
    </section>
  );
}
