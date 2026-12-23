'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Lenis from 'lenis';
import { projects, statusText, EMAIL, GITHUB } from '@/lib/projects';
import { worlds } from '@/lib/worlds';
import { fonts, canGL } from '@/lib/ready';
import type { Drive } from './world/Stage';

const Stage = dynamic(() => import('./world/Stage'), { ssr: false });
const Invasion = dynamic(() => import('./Invasion'), { ssr: false });
const get = (id: string) => projects.find((p) => p.id === id)!;
const HERO = { bg: '#5b41f5', ink: '#ffffff' };

export default function Home() {
  const N = worlds.length, drive = useRef<Drive>({ i: 0, edge: 9999, p: 0, on: true, acts: worlds.map(() => ({ t: 999 })), seen: 0 });
  const [gl, setGl] = useState(false), [ready, setReady] = useState(false), [cur, setCur] = useState(0), [war, setWar] = useState(false), [beat, setBeat] = useState(0);
  const calm = useRef(false), lenis = useRef<Lenis | null>(null);

  useEffect(() => {
    calm.current = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const n = Number(new URLSearchParams(location.search).get('beat')); if (Number.isInteger(n) && n > 0 && n < 100000) setBeat(n);
    if (canGL()) fonts().then(() => setGl(true));
    // scroll position -> which world is in front. A world holds still while its section is pinned.
    const el = [...document.querySelectorAll<HTMLElement>('[data-w]')], root = document.documentElement;
    let at: { t: number; b: number; x?: HTMLElement | null; end: number }[] = [], vh = innerHeight;
    const measure = () => { vh = innerHeight; at = el.map((e) => { const t = e.getBoundingClientRect().top + scrollY; const x = e.querySelector<HTMLElement>('.in > .wrap'), tx = e.querySelector<HTMLElement>('.tx') ?? x, off = tx ? tx.getBoundingClientRect().top - tx.closest('.in')!.getBoundingClientRect().top : 0; return { t, b: t + e.offsetHeight, x, end: Math.min(0.34, Math.max(0.16, (off - 50) / vh)) }; }); };
    measure(); const ro = new ResizeObserver(measure); ro.observe(document.body); addEventListener('resize', measure);
    const fine = matchMedia('(pointer: fine)').matches && !calm.current, len = fine ? new Lenis({ lerp: 0.13, wheelMultiplier: 0.95 }) : null; lenis.current = len;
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
      const m = bye ? 0 : f > 0.95 ? i + 1 : i; if (m !== top) { top = m; const w = m > 0 && m <= N ? worlds[m - 1] : HERO; root.style.setProperty('--ink', w.ink); root.style.setProperty('--bg', w.bg); }
    };
    raf = requestAnimationFrame(tick);
    // far jumps cross-fade instead of racing through every colour on the way
    const jump = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest?.<HTMLAnchorElement>('a[href^="#"], a[href^="/#"]'); if (!a || e.metaKey || e.ctrlKey) return;
      const t = document.getElementById(a.hash.slice(1)); if (!t) return; e.preventDefault(); history.pushState(null, '', a.hash);
      const y = t.getBoundingClientRect().top + scrollY, go = () => { len ? len.scrollTo(y, { immediate: true, force: true }) : scrollTo({ top: y, behavior: 'instant' }); };
      if (Math.abs(y - scrollY) < vh * 1.8 && !calm.current) { len ? len.scrollTo(y, { duration: 1.1 }) : scrollTo({ top: y, behavior: 'smooth' }); return; }
      const d = document as any; if (d.startViewTransition && !calm.current) d.startViewTransition(() => { go(); return new Promise((r) => setTimeout(r, 90)); }); else go();
    };
    document.addEventListener('click', jump);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); removeEventListener('resize', measure); document.removeEventListener('click', jump); len?.destroy(); };
  }, [N]);
  useEffect(() => { if (war) lenis.current?.stop(); else lenis.current?.start(); }, [war]);
  useEffect(() => { if (ready) document.documentElement.classList.add('live'); return () => document.documentElement.classList.remove('live'); }, [ready]);
  const play = useCallback((i: number) => { drive.current.acts[i].t = 0; }, []);
  const auto = useCallback((i: number) => { if (!calm.current) play(i); }, [play]);

  return (
    <>
      <Nav />
      {gl && <div className={`stage ${ready ? 'in' : ''}`} aria-hidden="true"><Stage drive={drive} onAct={auto} onReady={() => setReady(true)} /></div>}
      <nav className={`dots ${cur < 1 || cur > N ? 'off' : ''}`} aria-label="Projects">{worlds.map((w, i) => <a key={w.id} href={`#${w.id}`} aria-label={get(w.id).name} className={cur === i + 1 ? 'on' : ''} />)}</nav>
      <main>
        <section className="s hero" data-w="0"><div className="in"><div className="wrap">
          <h1 className="h1">Apps, bots and crypto products that ship.</h1>
          <div className="row"><p>Everything in this pile is something I built. Go on, throw it around.</p><div><a href="#cryptora" className="btn btn-p">See them all</a><a href="#quote" className="btn btn-g">Get a price</a></div></div>
        </div></div></section>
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
        <div className="rest"><Services /><Crypto /><Process /><Quote /><FAQ /></div>
        <Bye n={N + 1} />
      </main>
      {war && <Invasion beat={beat} onClose={() => setWar(false)} />}
    </>
  );
}

/* over plain text the bar gets a background, over the 3D worlds it stays clear */
export function Nav({ bar = '#150c3f' }: { bar?: string }) {
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const f = () => { const r = document.querySelector('.rest, .case-b')?.getBoundingClientRect(); setSolid(!!r && r.top < 60 && r.bottom > 40); };
    f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f);
  }, []);
  return <header className={`nav ${solid ? 'solid' : ''}`} style={{ ['--bar' as any]: bar }}><div className="wrap nav-in"><a href="/" className="logo">FreeNation</a><nav className="nav-l"><a href="/#cryptora">Work</a><a href="/#services">Services</a><a href="/#quote">Pricing</a><a href="/#faq">FAQ</a></nav><a href="/#contact" className="btn">Start a project</a></div></header>;
}

function Bye({ n }: { n: number }) {
  const [copied, setCopied] = useState(false);
  const copy = () => navigator.clipboard?.writeText(EMAIL).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); });
  return (
    <section id="contact" className="bye" data-w={n} style={{ ['--ink' as any]: '#fff', ['--bg' as any]: '#5b41f5' }}>
      <div className="wrap">
        <h2 className="h1">Let’s add yours to the pile.</h2>
        <p>You get a clear plan and a fixed quote within 24 hours.</p>
        <div className="acts"><a className="btn btn-p" href={`mailto:${EMAIL}?subject=New%20project%20inquiry`}>Email me</a><a className="btn btn-g" href="#quote">Price it first</a></div>
        <footer className="end"><button className="copy" onClick={copy}>{copied ? 'Copied' : `Copy ${EMAIL}`}</button><a href={GITHUB} target="_blank" rel="noopener">GitHub</a><span>© {new Date().getFullYear()} FreeNation Softwares</span></footer>
      </div>
    </section>
  );
}

/* ---------- services: each one wears the colours of a project that proves it */
const services = [
  ['bouncer', 'Android apps', 'Flutter apps with ads or subscriptions, taken all the way to a Play Store release.', '$350'],
  ['autoforward', 'Telegram bots', 'Automation, forwarding, payments, admin tools and hosting.', '$120'],
  ['rugguard', 'Mini Apps', 'Full web apps inside Telegram, with wallets and payments.', '$300'],
  ['cryptora', 'Crypto and Web3', 'Payment gateways, token tools, trackers and wallet integrations.', '$400'],
  ['sillage', 'Websites and stores', 'Fast sites and online stores that are ready for search.', '$150'],
  ['autopost', 'AI and automation', 'AI features and jobs that run on a schedule without you.', '$100'],
];
function Services() {
  return (
    <section id="services" className="sec"><div className="wrap">
      <div className="sec-head"><h2 className="h2">What I can build for you</h2><p className="lead">One person handles design, code and launch, so nothing gets lost between freelancers.</p></div>
      <div className="sv">{services.map(([id, t, d, c]) => { const w = worlds.find((x) => x.id === id)!; return <article key={t} style={{ ['--bg' as any]: w.bg, ['--ink' as any]: w.ink }}><img src={`/toys/${id}.webp`} width={900} height={760} alt="" loading="lazy" /><div><h3>{t}</h3><p>{d}</p><b>from {c}</b></div></article>; })}</div>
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
      </div>
    </section>
  );
}

/* ---------- quote ---------- */
const TYPES = [['Android app', 350], ['Telegram bot', 120], ['Mini App', 300], ['Crypto / Web3', 400], ['Website', 150], ['E-commerce', 250], ['Game', 450], ['AI automation', 100]] as const;
const FEATS = [['User accounts', 60], ['Payments', 90], ['Admin panel', 110], ['AI features', 90], ['Ads (AdMob)', 40], ['Multi-language', 50], ['Custom animations', 70], ['Store publishing', 50]] as const;

function Quote() {
  const [type, setType] = useState(0);
  const [feats, setFeats] = useState<string[]>([]);
  const [fast, setFast] = useState(false);
  const r = useMemo(() => {
    let b = TYPES[type][1] + FEATS.filter((f) => feats.includes(f[0])).reduce((s, f) => s + f[1], 0);
    if (fast) b *= 1.35;
    const lo = Math.round(b / 10) * 10, hi = Math.round((b * 1.5) / 10) * 10;
    const wk = Math.max(1, Math.round(b / 220 / (fast ? 1.6 : 1)));
    const body = `Hi FreeNation Softwares,\n\nI'd like a quote for:\n\nType: ${TYPES[type][0]}\nFeatures: ${feats.join(', ') || '-'}\nTimeline: ${fast ? 'Fast-track' : 'Standard'}\nEstimate shown: $${lo} - $${hi}\n\nAbout my idea:\n\n`;
    return { lo, hi, wk, href: `mailto:${EMAIL}?subject=${encodeURIComponent('Project brief: ' + TYPES[type][0])}&body=${encodeURIComponent(body)}` };
  }, [type, feats, fast]);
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
            <h4>What are we building?</h4>
            <div className="opts">{TYPES.map(([n], i) => (<button key={n} className={`opt ${type === i ? 'on' : ''}`} onClick={() => setType(i)}>{n}</button>))}</div>
            <h4>Features</h4>
            <div className="opts">{FEATS.map(([n]) => (<button key={n} className={`opt ${feats.includes(n) ? 'on' : ''}`} onClick={() => tog(n)}>{n}</button>))}</div>
            <h4>Timeline</h4>
            <div className="opts">
              <button className={`opt ${!fast ? 'on' : ''}`} onClick={() => setFast(false)}>Standard</button>
              <button className={`opt ${fast ? 'on' : ''}`} onClick={() => setFast(true)}>Fast-track +35%</button>
            </div>
          </div>
          <div className="q-r">
            <small>Estimated range</small>
            <div className="q-price">${r.lo.toLocaleString()}–${r.hi.toLocaleString()}</div>
            <span className="q-eta">~{r.wk}–{r.wk + 1} weeks · {fast ? 'fast-track' : 'standard'}</span>
            <ul className="inc"><li>Fixed price, agreed before work starts</li><li>Half upfront, half on delivery</li><li>Full source code in your GitHub</li><li>Free bug fixes after launch</li></ul>
            <a className="btn btn-a" href={r.href}>Send this brief</a>
            <small className="q-note">This is an estimate. The final quote comes after a short chat.</small>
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
