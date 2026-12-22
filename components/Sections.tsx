'use client';

import { useMemo, useState } from 'react';
import { motion, useMotionValue, useSpring, AnimatePresence } from 'framer-motion';
import { projects, statusLabel, cats, EMAIL, GITHUB } from '@/lib/projects';
import { Phone } from './Screens';
import { Split } from './Chrome';
import { playSound } from '@/lib/hooks';

/* ---------- Work index (editorial list + floating preview) ---------- */
export function WorkIndex() {
  const [hover, setHover] = useState<string | null>(null);
  const [cat, setCat] = useState<string>('all');
  const list = cat === 'all' ? projects : projects.filter((p) => (p.cat as string[]).includes(cat));
  const mx = useMotionValue(0), my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 250, damping: 25 }), y = useSpring(my, { stiffness: 250, damping: 25 });
  return (
    <section id="work" className="work" onPointerMove={(e) => { mx.set(e.clientX + 30); my.set(e.clientY - 170); }}>
      <div className="wrap">
        <div className="sec-head reveal">
          <p className="eyebrow">(01) — Selected Work</p>
          <h2 className="display wipe"><Split text="Shipped, " /><em><Split text="not" /></em><Split text=" mocked." /></h2>
        </div>
        <div className="w-tabs">
          {cats.map(([k, l]) => (
            <button key={k} className={`w-tab ${cat === k ? 'on' : ''}`} onClick={() => { setCat(k); playSound('click'); }}>
              {l}<sup>{k === 'all' ? projects.length : projects.filter((p) => (p.cat as string[]).includes(k)).length}</sup>
            </button>
          ))}
        </div>
        <div className="w-list">
          {list.map((p, i) => {
            return (
              <a key={p.id} className="w-row" href={`/work/${p.id}/`}
                onPointerEnter={() => setHover(p.id)} onPointerLeave={() => setHover(null)} style={{ ['--ac' as any]: p.accent }}>
                <span className="w-n mono">{String(i + 1).padStart(2, '0')}</span>
                <span className="w-name">{p.name}</span>
                <span className="w-kind">{p.kind}</span>
                <span className="w-plat mono">{p.plat}</span>
                <span className={`pill pill-${p.status}`}>{statusLabel[p.status]}</span>
                <span className="w-arr">→</span>
              </a>
            );
          })}
        </div>
      </div>
      <motion.div className="w-prev" style={{ x, y }}>
        <AnimatePresence mode="wait">
          {hover && (
            <motion.div key={hover} initial={{ opacity: 0, scale: 0.7, rotate: -8 }} animate={{ opacity: 1, scale: 1, rotate: -4 }} exit={{ opacity: 0, scale: 0.7 }} transition={{ duration: 0.25 }}>
              <Phone id={hover} scale={0.6} />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}

/* ---------- Services ---------- */
const services = [
  ['Android Apps', 'Flutter apps with real polish, AdMob or subscriptions, and a full Play Store launch.', '$350'],
  ['Telegram Bots', 'Automation, forwarding, Stars or crypto payments, admin tools and 24/7 hosting.', '$120'],
  ['Mini Apps', 'Full web apps inside Telegram, with wallets, payments and serverless backends.', '$300'],
  ['Websites', 'Fast, animated, SEO-ready sites that turn visitors into customers.', '$150'],
  ['E-commerce', 'Catalog, cart, checkout and order management, all branded to you.', '$250'],
  ['AI & Automation', 'LLM features, auto-posting engines and workflows that run while you sleep.', '$100'],
];

export function Services() {
  return (
    <section id="services" className="svc-sec">
      <div className="wrap">
        <div className="sec-head reveal">
          <p className="eyebrow">(05) — Services</p>
          <h2 className="display wipe"><Split text="One studio." /><br /><em><Split text="Whole" /></em><Split text=" product." /></h2>
          <p className="lead">There are no hand-offs between five freelancers. Design, code, deployment and store launch all happen under one roof.</p>
        </div>
        <div className="svc-grid">
          {services.map(([t, d, p], i) => (
            <div key={t} className="svc reveal">
              <span className="svc-i serif">{String(i + 1).padStart(2, '0')}</span>
              <h3>{t}</h3>
              <p>{d}</p>
              <span className="mono svc-p">from {p}</span>
            </div>
          ))}
        </div>
        <div className="stats reveal">
          <div><b className="serif"><span className="svc-n">12</span>+</b><span>products built</span></div>
          <div><b className="serif"><span className="svc-n">178</span></b><span>countries reached</span></div>
          <div><b className="serif">24/7</b><span>bots running live</span></div>
          <div><b className="serif">100%</b><span>source code yours</span></div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Quote.app estimator ---------- */
const TYPES = [['📱', 'Android app', 350], ['🤖', 'Telegram bot', 120], ['🧩', 'Mini App', 300], ['🌐', 'Website', 150], ['🛒', 'E-commerce', 250], ['⚡', 'AI automation', 100], ['🪙', 'Crypto / Web3', 400], ['🎮', 'Game', 450]] as const;
const FEATS = [['User accounts', 60], ['Payments', 90], ['Admin panel', 110], ['AI features', 90], ['Ads (AdMob)', 40], ['Multi-language', 50], ['Custom animations', 70], ['Store publishing', 50]] as const;

export function Quote() {
  const [type, setType] = useState(0);
  const [feats, setFeats] = useState<string[]>([]);
  const [fast, setFast] = useState(false);
  const r = useMemo(() => {
    let b = TYPES[type][2] + FEATS.filter((f) => feats.includes(f[0])).reduce((s, f) => s + f[1], 0);
    if (fast) b *= 1.35;
    const lo = Math.round(b / 10) * 10, hi = Math.round((b * 1.5) / 10) * 10;
    const wk = Math.max(1, Math.round(b / 220 / (fast ? 1.6 : 1)));
    const body = `Hi FreeNation Softwares,\n\nI'd like a quote for:\n\nType: ${TYPES[type][1]}\nFeatures: ${feats.join(', ') || '-'}\nTimeline: ${fast ? 'Fast-track' : 'Standard'}\nEstimate shown: $${lo} - $${hi}\n\nAbout my idea:\n\n`;
    const href = `mailto:${EMAIL}?subject=${encodeURIComponent('Project brief: ' + TYPES[type][1])}&body=${encodeURIComponent(body)}`;
    return { lo, hi, wk, href };
  }, [type, feats, fast]);
  const tog = (f: string) => setFeats((x) => (x.includes(f) ? x.filter((y) => y !== f) : [...x, f]));

  return (
    <section id="quote" className="quote-sec">
      <div className="wrap">
        <div className="sec-head reveal">
          <p className="eyebrow">(06) — Quote.app</p>
          <h2 className="display wipe"><Split text="Price it in " /><em><Split text="30 seconds." /></em></h2>
        </div>
        <div className="qwin reveal">
          <div className="win-bar"><div className="win-dots"><button aria-label="" /><i /><i /></div><span>quote.app</span><em /></div>
          <div className="q-body">
            <div className="q-l">
              <h4 className="mono">1 / WHAT ARE WE BUILDING?</h4>
              <div className="opts">
                {TYPES.map(([e, n], i) => (<button key={n} className={`opt ${type === i ? 'on' : ''}`} onClick={() => { setType(i); playSound('click'); }}>{e} {n}</button>))}
              </div>
              <h4 className="mono">2 / FEATURES</h4>
              <div className="opts">
                {FEATS.map(([n]) => (<button key={n} className={`opt ${feats.includes(n) ? 'on' : ''}`} onClick={() => { tog(n); playSound('click'); }}>{n}</button>))}
              </div>
              <h4 className="mono">3 / TIMELINE</h4>
              <div className="opts">
                <button className={`opt ${!fast ? 'on' : ''}`} onClick={() => setFast(false)}>Standard</button>
                <button className={`opt ${fast ? 'on' : ''}`} onClick={() => setFast(true)}>🚀 Fast-track +35%</button>
              </div>
            </div>
            <div className="q-r">
              <small className="mono">ESTIMATED RANGE</small>
              <motion.div key={r.lo} className="q-price serif" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>${r.lo.toLocaleString()}–${r.hi.toLocaleString()}</motion.div>
              <span className="q-eta">~{r.wk}–{r.wk + 1} weeks · {fast ? 'fast-track' : 'standard'}</span>
              <a className="btn btn-o" href={r.href}>Send this brief →</a>
              <small className="q-note">This is an estimate. The final quote comes after a short chat.</small>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Contact ---------- */
export function Contact() {
  const [copied, setCopied] = useState(false);
  const copy = () => { navigator.clipboard?.writeText(EMAIL).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); }); };
  return (
    <section id="contact" className="contact">
      <div className="big-marq"><div className="big-marq-in serif">
        {Array.from({ length: 2 }).map((_, k) => (<span key={k}>Let&apos;s build something <em>people use</em> — Let&apos;s build something <em>people use</em> — </span>))}
      </div></div>
      <div className="wrap c-in">
        <p className="lead">Tell me the idea. You get a clear plan and a fixed quote within 24 hours.</p>
        <div className="c-btns">
          <a className="btn btn-o" href={`mailto:${EMAIL}?subject=New%20project%20inquiry`}>✉ Email me</a>
          {/* TODO: add Telegram / Fiverr / Upwork links here */}
          <a className="btn btn-g" href={GITHUB} target="_blank" rel="noopener">GitHub ↗</a>
          <a className="btn btn-g" href="#quote">Get estimate</a>
        </div>
        <button className="c-mail mono" onClick={copy}>{copied ? '✓ copied' : `${EMAIL} — click to copy`}</button>
      </div>
      <footer className="wrap foot">
        <span>© {new Date().getFullYear()} FreeNation Softwares</span>
        <span className="mono">Built with Next.js · Three.js · GSAP</span>
        <a href="#top">Back to top ↑</a>
      </footer>
    </section>
  );
}
