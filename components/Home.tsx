'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Lenis from 'lenis';
import { projects, statusText, EMAIL, GITHUB } from '@/lib/projects';
import { worlds } from '@/lib/worlds';
import { services } from '@/lib/services';
import { tools } from '@/lib/tools';
import { stories } from '@/lib/stories';
import { TYPES, FEATS, estimate } from '@/lib/quote';
import { use3d } from '@/lib/use3d';
import { copyText } from '@/lib/copy';
import Safe from './Safe';
import type { Drive } from './world/Stage';

const Stage = dynamic(() => import('./world/Stage'), { ssr: false });
const Invasion = dynamic(() => import('./Invasion'), { ssr: false });
const get = (id: string) => projects.find((p) => p.id === id)!;
const HERO = { bg: '#5b41f5', ink: '#ffffff' }, REST = { bg: '#150c3f', ink: '#ffffff' };

export default function Home() {
  const N = worlds.length, drive = useRef<Drive>({ tops: [], free: 0.5, i: 0, edge: 9999, p: 0, on: true, acts: worlds.map(() => ({ t: 999 })), seen: 0 });
  const { on: gl, ready, off, fail, lost, done } = use3d();
  const [cur, setCur] = useState(0), [war, setWar] = useState(false), [beat, setBeat] = useState(0);
  const calm = useRef(false), lenis = useRef<Lenis | null>(null);

  useEffect(() => {
    calm.current = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const n = Number(new URLSearchParams(location.search).get('beat')); if (Number.isInteger(n) && n > 0 && n < 100000) setBeat(n);
    // scroll position -> which world is in front. A world holds still while its section is pinned.
    const el = [...document.querySelectorAll<HTMLElement>('[data-w]')], root = document.documentElement;
    let at: { t: number; b: number; x?: HTMLElement | null; end: number; off: number }[] = [], vh = innerHeight;
    const measure = () => { vh = innerHeight; at = el.map((e) => { const t = e.getBoundingClientRect().top + scrollY; const x = e.querySelector<HTMLElement>('.in > .wrap'), tx = e.querySelector<HTMLElement>('.tx') ?? x, off = tx ? tx.getBoundingClientRect().top - tx.closest('.in')!.getBoundingClientRect().top : 0; return { t, b: t + e.offsetHeight, x, end: Math.min(0.34, Math.max(0.16, (off - 50) / vh)), off }; });
      drive.current.tops = at.map((b) => b.off);
      // free space under the words of the first and the last screen, where the toys pile up
      const under = (q: string) => { const e = document.querySelector(q)!, s = e.closest('.in, .bye')!; return (vh - (e.getBoundingClientRect().bottom - s.getBoundingClientRect().top)) / vh; };
      drive.current.free = Math.min(under('.hero .row'), under('.bye .end'));
    };
    measure(); document.fonts.ready.then(measure); const ro = new ResizeObserver(measure); ro.observe(document.body); addEventListener('resize', measure);
    const fine = matchMedia('(pointer: fine)').matches && !calm.current, len = fine ? new Lenis({ lerp: 0.13, wheelMultiplier: 0.95 }) : null; lenis.current = len;
    const tint = document.querySelector('meta[name="theme-color"]');
    let raf = 0, last = performance.now(), front = -9, top = -9; const seen: number[] = [];
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick); len?.raf(now);
      const y = scrollY, D = drive.current, dt = Math.min(0.1, (now - last) / 1000); last = now;
      let i = 0; at.forEach((b, k) => { if (b.t - y <= 1) i = k; });
      const bye = at[N + 1].t - y < vh, gone = vh - (at[i].b - y), left = Math.min(1, Math.max(0, gone / vh)), f = i === N ? 0 : left, p = bye ? N + 1 : i + f;
      D.i = bye ? N : i; D.edge = bye ? 0 : vh * (1 - f); D.on = at[N].b - y > 0 || bye;
      D.p = calm.current || Math.abs(p - D.p) > 1.6 ? p : D.p + (p - D.p) * (1 - Math.exp(-dt * (len ? 18 : 13)));
      // words clear out before they reach the menu
      at.forEach((b, k) => { if (!b.x) return; const o = k < i ? 0 : k > i ? 1 : Math.round(Math.min(1, Math.max(0, (b.end - left) / (b.end * 0.6))) * 50) / 50; if (seen[k] !== o) { seen[k] = o; b.x.style.opacity = String(o); } });
      const c = Math.round(p); if (c !== front) { front = c; setCur(c); }
      // the menu takes the colours of whatever is behind it
      const m = bye && at[N + 1].t - y < 60 ? 0 : i === N && left > 0.94 ? -1 : f > 0.95 ? i + 1 : i; if (m !== top) { top = m; const w = m < 0 ? REST : m > 0 && m <= N ? worlds[m - 1] : HERO; tint?.setAttribute('content', w.bg); root.classList.toggle('plain', m < 0); root.style.setProperty('--ink', w.ink); root.style.setProperty('--bg', w.bg); }
    };
    raf = requestAnimationFrame(tick);
    // far jumps cross-fade instead of racing through every colour on the way
    const jump = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest?.<HTMLAnchorElement>('a[href^="#"], a[href^="/#"]'); if (!a || e.metaKey || e.ctrlKey) return;
      const t = document.getElementById(a.hash.slice(1)); if (!t) return; e.preventDefault(); history.pushState(null, '', a.hash);
      const y = t.getBoundingClientRect().top + scrollY, go = () => { len ? len.scrollTo(y, { immediate: true, force: true }) : scrollTo({ top: y, behavior: 'instant' }); };
      if (Math.abs(y - scrollY) < vh * 1.8 && !calm.current) { len ? len.scrollTo(y, { duration: 1.1 }) : scrollTo({ top: y, behavior: 'smooth' }); return; }
      const d = document as any; if (d.startViewTransition && !calm.current) { const v = d.startViewTransition(() => { go(); return new Promise((r) => setTimeout(r, 90)); }); v.ready.catch(() => {}); v.finished.catch(() => {}); } else go();
    };
    document.addEventListener('click', jump);
    // tabbing into a section brings the whole section into view, not only its button
    const tab = (e: FocusEvent) => { const t = e.target as HTMLElement, k = el.indexOf(t.closest<HTMLElement>('.s')!); if (k < 0 || !t.matches(':focus-visible') || Math.abs(at[k].t - scrollY) < vh * 0.15) return; const y = at[k].t; requestAnimationFrame(() => { len ? len.scrollTo(y, { immediate: true, force: true }) : scrollTo({ top: y, behavior: 'instant' }); }); };
    document.addEventListener('focusin', tab);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); removeEventListener('resize', measure); document.removeEventListener('click', jump); document.removeEventListener('focusin', tab); len?.destroy(); };
  }, [N]);
  useEffect(() => { if (war) lenis.current?.stop(); else lenis.current?.start(); }, [war]);
  useEffect(() => { if (ready) document.documentElement.classList.add('live'); return () => document.documentElement.classList.remove('live'); }, [ready]);
  useEffect(() => { document.documentElement.classList.toggle('flat', off); }, [off]);
  const play = useCallback((i: number) => { drive.current.acts[i].t = 0; }, []);
  const auto = useCallback((i: number) => { if (!calm.current) play(i); }, [play]);

  return (
    <>
      <a className="skip" href="#services">Skip to services and prices</a>
      <Nav />
      {gl && <div className={`stage ${ready ? 'in' : ''}`} aria-hidden="true"><Safe onFail={fail}><Stage drive={drive} onAct={auto} onReady={done} onLost={lost} /></Safe></div>}
      <nav className={`dots ${cur < 1 || cur > N ? 'off' : ''}`} aria-label="Projects">{worlds.map((w, i) => <a key={w.id} href={`#${w.id}`} aria-label={get(w.id).name} className={cur === i + 1 ? 'on' : ''} />)}</nav>
      <main>
        <section className="s hero" data-w="0"><div className="in"><div className="wrap">
          <h1 className="h1">Apps, bots and crypto products that ship.</h1>
          <div className="row"><p>Everything in this pile is something I built. Go on, throw it around.</p><div><a href="#cryptora" className="btn btn-p">See them all</a><a href="#quote" className="btn btn-g">Get a price</a></div></div>
        </div>{off && <img className="pile" src="/toys/pile.webp" width={1600} height={560} alt="" />}</div></section>
        {worlds.map((w, i) => {
          const p = get(w.id), game = w.id === 'laserblitz';
          return (
            <section key={w.id} id={w.id} className="s w" data-w={i + 1} onClick={(e) => { if (!(e.target as HTMLElement).closest('a, button') && !String(getSelection())) play(i); }} style={{ ['--bg' as any]: w.bg, ['--ink' as any]: w.ink }}><div className="in"><div className="wrap">
              <div className="tx">
                <span className="st">{statusText[p.status]}</span>
                <h2>{p.name}</h2>
                <p>{w.line}</p>
                <div className="acts"><button className="btn btn-p" onClick={() => (game ? setWar(true) : play(i))}>{game && beat ? `Beat ${beat.toLocaleString('en-US')} points` : w.verb}</button><a className="btn btn-g" href={`/work/${w.id}/`}>See the project</a></div>
              </div>
              <img className="pic" src={`/toys/${w.id}.webp`} width={900} height={760} alt="" loading="lazy" />
            </div></div></section>
          );
        })}
        <div className="rest"><Services /><Closer /><Crypto /><Process /><Quote /><Tools /><FAQ /></div>
        <Bye n={N + 1} />
      </main>
      {war && <Safe onFail={() => setWar(false)}><Invasion beat={beat} onClose={() => setWar(false)} /></Safe>}
    </>
  );
}

/* over plain text the bar gets a background, over the 3D worlds it stays clear */
export function Nav({ bar = '#150c3f' }: { bar?: string }) {
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const f = () => { const r = document.querySelector('.rest, .case-b')?.getBoundingClientRect(); setSolid(r ? r.top < 60 && r.bottom > 40 : scrollY > 16); };
    f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f);
  }, []);
  const [open, setOpen] = useState(false), box = useRef<HTMLElement>(null), key = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); key.current?.focus(); } }, out = (e: Event) => { if (!box.current?.contains(e.target as Node)) setOpen(false); }, shut = () => setOpen(false);
    addEventListener('keydown', k); addEventListener('pointerdown', out); addEventListener('resize', shut); return () => { removeEventListener('keydown', k); removeEventListener('pointerdown', out); removeEventListener('resize', shut); };
  }, [open]);
  const links = [['/#cryptora', 'Work'], ['/#services', 'Services'], ['/#quote', 'Pricing'], ['/tools/', 'Free tools'], ['/city/', '3D city'], ['/#faq', 'FAQ']];
  return (
    <header ref={box} className={`nav ${solid ? 'solid' : ''}`} style={{ ['--bar' as any]: bar }}>
      <div className="wrap nav-in">
        <a href="/" className="logo">FreeNation</a>
        <nav className="nav-l" aria-label="Main">{links.map(([h, t]) => <a key={h} href={h}>{t}</a>)}</nav>
        <a href="/#contact" className="btn">Start a project</a>
        <button ref={key} className="mb" aria-expanded={open} aria-controls="menu" aria-label={open ? 'Close menu' : 'Menu'} onClick={() => setOpen(!open)}><i /></button>
      </div>
      <nav id="menu" className="menu" aria-label="Menu" hidden={!open} onClick={(e) => { if ((e.target as HTMLElement).closest('a')) setOpen(false); }}>
        <div>{[...links.slice(1), ['/#contact', 'Contact']].map(([h, t]) => <a key={h} href={h}>{t}</a>)}</div>
        <p>Projects</p>
        <ul>{worlds.map((w) => <li key={w.id}><a href={`/#${w.id}`}><i style={{ background: w.bg }} />{get(w.id).name}</a></li>)}</ul>
      </nav>
    </header>
  );
}

function Bye({ n }: { n: number }) {
  const [copied, setCopied] = useState(false);
  const copy = () => copyText(EMAIL).then((ok) => { if (!ok) return; setCopied(true); setTimeout(() => setCopied(false), 1800); });
  return (
    <section id="contact" className="bye" data-w={n} style={{ ['--ink' as any]: '#fff', ['--bg' as any]: '#5b41f5' }}>
      <div className="wrap">
        <h2 className="h1">Let’s add yours to the pile.</h2>
        <p>You get a clear plan and a fixed quote within 24 hours.</p>
        <div className="acts"><a className="btn btn-p" href={`mailto:${EMAIL}?subject=New%20project%20inquiry`}>Email me</a><a className="btn btn-g" href="#quote">Price it first</a></div>
        <footer className="end"><button className="copy" onClick={copy}>{copied ? 'Email copied' : `Copy ${EMAIL}`}</button><a href={GITHUB} target="_blank" rel="noopener">GitHub</a><span>© {new Date().getFullYear()} FreeNation Softwares</span></footer>
      </div>
    </section>
  );
}

/* ---------- services: each one wears the colours of a project that proves it */
function Services() {
  return (
    <section id="services" className="sec"><div className="wrap">
      <div className="sec-head"><h2 className="h2">What I can build for you</h2><p className="lead">One person handles design, code and launch, so nothing gets lost between freelancers.</p></div>
      <div className="sv">{services.map((s) => { const w = worlds.find((x) => x.id === s.world)!; return <a key={s.slug} href={`/services/${s.slug}/`} style={{ ['--bg' as any]: w.bg, ['--ink' as any]: w.ink }}><img src={`/toys/${s.world}.webp`} width={900} height={760} alt="" loading="lazy" /><div><h3>{s.name}</h3><p>{s.line}</p><b>from ${TYPES[s.type][1]}</b></div></a>; })}</div>
    </div></section>
  );
}

function Closer() {
  return (
    <section id="stories" className="sec"><div className="wrap">
      <div style={{ marginBottom: 'clamp(28px, 4vw, 52px)' }}><h2 className="h2" style={{ marginBottom: 18 }}>Look closer</h2><p className="lead">Read how three of them were built, or drive through all twelve.</p></div>
      <div className="clo">
        <a className="clo-c" href="/city/"><img src="/og/city.jpg" width={1200} height={630} alt="" loading="lazy" /><span><b>Project city</b>Every building is a project. Take the car.</span></a>
        <ul className="tl">{stories.map((s) => <li key={s.id}><a href={`/stories/${s.id}/`}><img src={`/toys/${s.id}.webp`} width={900} height={760} alt="" loading="lazy" style={{ background: worlds.find((w) => w.id === s.id)!.bg }} /><span><b>{s.title}</b>{get(s.id).name}</span></a></li>)}</ul>
      </div>
    </div></section>
  );
}

function Tools() {
  return (
    <section id="tools" className="sec"><div className="wrap cr">
      <div><h2 className="h2">Free tools. Use them today.</h2><p className="lead">No sign-up and nothing to install.</p></div>
      <ul className="tl">{tools.map((t) => <li key={t.slug}><a href={`/tools/${t.slug}/`}><img src={`/toys/${t.world}.webp`} width={900} height={760} alt="" loading="lazy" style={{ background: worlds.find((w) => w.id === t.world)!.bg }} /><span><b>{t.name}</b>{t.line}</span></a></li>)}</ul>
    </div></section>
  );
}

const skills = [
  ['Crypto payments', 'Checkouts, payment links and wallet flows that settle straight to the merchant.'],
  ['On-chain analysis', 'Reading wallets, liquidity and token contracts to see what is really happening.'],
  ['Token security', 'Spotting rug-pull and scam patterns before money goes in.'],
  ['Whale tracking', 'Following the large wallets that move markets.'],
];
function Crypto() {
  return <section id="crypto" className="sec"><div className="wrap cr"><div><h2 className="h2">A developer who is also a crypto expert.</h2><p className="lead">I follow these markets every day. You won’t have to explain gas, wallets or rug pulls to me before we start.</p></div><dl>{skills.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl></div></section>;
}
/* ---------- process ---------- */
function Process() {
  const s = [
    ['Brief', 'You share the idea. Within 24 hours you get the scope, a fixed price and a timeline.'],
    ['Design', 'You review a clickable preview before the main build starts.'],
    ['Build', 'You get test APKs, bot links or staging URLs as the work moves.'],
    ['Launch', 'I deploy, publish and hand over the code, then fix bugs for free after launch.'],
  ];
  return (
    <section id="process" className="sec">
      <div className="wrap">
        <h2 className="h2">How a project runs</h2>
        <ol className="proc">{s.map(([t, d]) => (<li key={t}><b>{t}</b><p>{d}</p></li>))}</ol>
        <p className="lead" style={{ marginTop: 30, maxWidth: 'none' }}>You can follow all of it on your own private page. <a href="/client/#sample" style={{ color: '#fff', fontWeight: 600, textDecoration: 'underline', textUnderlineOffset: 5 }}>See a sample client page</a></p>
      </div>
    </section>
  );
}

/* ---------- quote ---------- */
function Quote() {
  const [type, setType] = useState(0);
  const [feats, setFeats] = useState<string[]>([]);
  const [fast, setFast] = useState(false);
  const r = useMemo(() => {
    const { lo, hi, wk } = estimate(type, feats, fast);
    const body = `Hi FreeNation Softwares,\n\nI'd like a quote for:\n\nType: ${TYPES[type][0]}\nFeatures: ${feats.join(', ') || '-'}\nTimeline: ${fast ? 'Fast-track' : 'Standard'}\nEstimate shown: $${lo} - $${hi}\n\nAbout my idea:\n\n`;
    return { lo, hi, wk, body, href: `mailto:${EMAIL}?subject=${encodeURIComponent('Project brief: ' + TYPES[type][0])}&body=${encodeURIComponent(body)}` };
  }, [type, feats, fast]);
  // service pages link here with the right type already picked
  useEffect(() => { const q = new URLSearchParams(location.search), t = Number(q.get('type') ?? NaN); if (Number.isInteger(t) && TYPES[t]) setType(t); const f = (q.get('f') ?? '').split(',').filter((x) => FEATS.some((y) => y[0] === x)); if (f.length) setFeats(f); }, []);
  const [sent, setSent] = useState('');
  const copy = () => copyText(`${r.body.trim()}`).then((ok) => { setSent(ok ? `Copied. Paste it in an email to ${EMAIL}.` : `Please email ${EMAIL}.`); setTimeout(() => setSent(''), 6000); });
  const tog = (f: string) => setFeats((x) => (x.includes(f) ? x.filter((y) => y !== f) : [...x, f]));
  return (
    <section id="quote" className="sec">
      <div className="wrap">
        <div className="sec-head">
          <h2 className="h2">Price your project in 30 seconds.</h2>
          <p className="lead">Pick what you need, see a range, then send the brief in one click.</p>
        </div>
        <div className="card q">
          <div className="q-l">
            <h3>What are we building?</h3>
            <div className="opts">{TYPES.map(([n], i) => (<button key={n} aria-pressed={type === i} className={`opt ${type === i ? 'on' : ''}`} onClick={() => setType(i)}>{n}</button>))}</div>
            <h3>Features</h3>
            <div className="opts">{FEATS.map(([n]) => (<button key={n} aria-pressed={feats.includes(n)} className={`opt ${feats.includes(n) ? 'on' : ''}`} onClick={() => tog(n)}>{n}</button>))}</div>
            <h3>Timeline</h3>
            <div className="opts">
              <button aria-pressed={!fast} className={`opt ${!fast ? 'on' : ''}`} onClick={() => setFast(false)}>Standard</button>
              <button aria-pressed={fast} className={`opt ${fast ? 'on' : ''}`} onClick={() => setFast(true)}>Fast-track +35%</button>
            </div>
          </div>
          <div className="q-r">
            <small>Estimated range</small>
            <div className="q-price" role="status">${r.lo.toLocaleString('en-US')}–${r.hi.toLocaleString('en-US')}</div>
            <span className="q-eta">~{r.wk}–{r.wk + 1} weeks · {fast ? 'fast-track' : 'standard'}</span>
            <ul className="inc"><li>Fixed price, agreed before work starts</li><li>Half upfront, half on delivery</li><li>Full source code in your GitHub</li><li>Free bug fixes after launch</li></ul>
            <a className="btn btn-a" href={r.href}>Send this brief</a>
            <button className="q-c" onClick={copy}>No email app? Copy the brief</button>
            <small className="q-note" role="status">{sent || 'This is an estimate. The final quote comes after a short chat.'}</small>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- faq ---------- */
function FAQ() {
  const f = [
    ['How do payments work?', 'Usually 50% upfront and 50% on delivery. Bigger projects are split into milestones. You can pay in crypto (USDT), by PayPal, by UPI or through the platform you found me on.'],
    ['Do I get the source code?', 'Yes, always. The full source is pushed to your GitHub repository, and you own 100% of it.'],
    ['Can you publish my app on Google Play?', 'Yes. I handle the store listing, privacy policy, signed builds and the closed-testing process through to production approval.'],
    ['Can you build crypto payments into my product?', 'Yes. I build checkouts, payment links and wallet flows, using what I built for Cryptora.'],
    ['What happens after launch?', 'Every project includes a free bug-fix period. After that you can choose monthly maintenance or pay per update.'],
  ];
  return (
    <section id="faq" className="sec">
      <div className="wrap faq-g">
        <h2 className="h2">Questions clients ask</h2>
        <div className="faq">{f.map(([q, a]) => (<details key={q}><summary>{q}</summary><p>{a}</p></details>))}</div>
      </div>
    </section>
  );
}
