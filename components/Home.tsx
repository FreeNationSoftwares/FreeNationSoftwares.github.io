'use client';

import { useMemo, useState } from 'react';
import { projects, statusLabel, cats, EMAIL, type Project } from '@/lib/projects';
import { Phone } from './Screens';

/* ---------- tiny inline icons (no icon library) ---------- */
const I = {
  phone: <path d="M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm3 17h2" />,
  bot: <path d="M12 3v3m-6 3h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zm3 5h.01M15 14h.01" />,
  grid: <path d="M4 4h7v7H4zm9 0h7v7h-7zM4 13h7v7H4zm9 0h7v7h-7z" />,
  globe: <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm-9 9h18M12 3c2.5 2.5 3.5 6 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-6-3.5-9s1-6.5 3.5-9z" />,
  coin: <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm-3 6h4.5a2 2 0 0 1 0 4H9m0 0h5a2 2 0 0 1 0 4H9V9" />,
  spark: <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z" />,
  shield: <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zm-3 9l2 2 4-4" />,
  eye: <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zm10-3a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" />,
  chart: <path d="M4 20V10m6 10V4m6 16v-7m4 7H2" />,
  game: <path d="M6 9h12a4 4 0 0 1 4 4v1a3 3 0 0 1-5.4 1.8L15 14H9l-1.6 1.8A3 3 0 0 1 2 14v-1a4 4 0 0 1 4-4zm2 2v4m-2-2h4m6 0h.01M18 13h.01" />,
};
export const Icon = ({ n }: { n: keyof typeof I }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{I[n]}</svg>
);

/* ---------- stats ---------- */
export function Stats() {
  const s = [['12+', 'products designed & built'], ['178', 'countries reached on Google Play'], ['3', 'crypto chains live on mainnet'], ['24/7', 'bots running in production']];
  return (
    <section className="wrap" style={{ paddingTop: 60 }}>
      <div className="stats rv">{s.map(([v, l]) => (<div key={l}><b className="grad">{v}</b><span>{l}</span></div>))}</div>
    </section>
  );
}

/* ---------- work bento ---------- */
function ProjectCard({ p, big }: { p: Project; big?: boolean }) {
  return (
    <a href={`/work/${p.id}/`} className={`card pc rv ${big ? 'big' : ''}`} style={{ ['--ac' as any]: p.accent }}>
      <div className="pc-vis"><Phone id={p.id} scale={big ? 0.62 : 0.5} /></div>
      <div className="pc-txt">
        <div className="pc-top"><small>{p.plat}</small><span className={`pill pill-${p.status}`}>{statusLabel[p.status].replace(/^[^A-Z]+/, '')}</span></div>
        <h3>{p.name}</h3>
        <p>{big ? p.desc : p.kind}</p>
        <span className="pc-go">View case study <span>→</span></span>
      </div>
    </a>
  );
}

export function Work() {
  const [cat, setCat] = useState('all');
  const list = useMemo(() => (cat === 'all' ? projects : projects.filter((p) => (p.cat as string[]).includes(cat))), [cat]);
  return (
    <section id="work" className="sec">
      <div className="wrap">
        <div className="sec-head rv">
          <span className="eyebrow">Selected work</span>
          <h2 className="h2 grad">Shipped products, not mockups.</h2>
          <p className="lead">Every project here was designed, built and launched end to end, covering UI, backend, payments, ads and store publishing.</p>
        </div>
        <div className="tabs">
          {cats.map(([k, l]) => (
            <button key={k} className={`tab ${cat === k ? 'on' : ''}`} onClick={() => setCat(k)}>
              {l}<sup>{k === 'all' ? projects.length : projects.filter((p) => (p.cat as string[]).includes(k)).length}</sup>
            </button>
          ))}
        </div>
        <div className="bento">
          {list.map((p, i) => <ProjectCard key={p.id} p={p} big={cat === 'all' && (i === 0 || i === 4)} />)}
        </div>
      </div>
    </section>
  );
}

/* ---------- crypto ---------- */
const skills: [keyof typeof I, string, string][] = [
  ['eye', 'On-chain analysis', 'Reading wallets, liquidity and token contracts to see what is really happening.'],
  ['shield', 'Token security', 'Spotting rug-pull and scam patterns before money goes in.'],
  ['chart', 'Whale tracking', 'Following the large wallets that move markets.'],
  ['coin', 'Crypto payments', 'Gateways, checkouts and wallet flows on BEP20, TRON and TON.'],
  ['bot', 'Telegram & TON Web3', 'Mini Apps, bots and wallets built where crypto users already are.'],
  ['spark', 'Research & content', 'Turning market moves into clear daily content and tools.'],
];

export function Crypto() {
  const c = projects.find((p) => p.id === 'cryptora')!;
  return (
    <section id="crypto" className="sec">
      <div className="wrap">
        <div className="sec-head rv">
          <span className="eyebrow">Crypto & Web3</span>
          <h2 className="h2 grad">Crypto expert. Builder first.</h2>
          <p className="lead">I don&apos;t only build for crypto, I live in it. From a live payment gateway to scam detection and tax tools, every crypto product here comes from knowing how markets and traders actually work.</p>
        </div>
        <div className="cr">
          <a href={`/work/${c.id}/`} className="card feat rv" style={{ ['--ac' as any]: c.accent }}>
            <div className="feat-txt">
              <span className={`pill pill-${c.status}`} style={{ justifySelf: 'start' }}>LIVE ON MAINNET</span>
              <h3>Cryptora: a crypto payment gateway, live with real payments.</h3>
              <ul>
                <li>Hosted checkout and payment links</li>
                <li>USDT, USDC and BNB on BEP20, TRON and TON</li>
                <li>One-tap &quot;open in wallet&quot; and WalletConnect</li>
                <li>Merchant dashboard and admin panel</li>
              </ul>
              <span className="pc-go">View case study <span>→</span></span>
            </div>
            <div className="pc-vis" style={{ borderBottom: 0 }}><Phone id="cryptora" scale={0.62} /></div>
          </a>
          {skills.map(([ic, t, d]) => (
            <div key={t} className="card skill rv"><span className="ic"><Icon n={ic} /></span><b>{t}</b><p>{d}</p></div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- services ---------- */
const services: [keyof typeof I, string, string, string][] = [
  ['phone', 'Android apps', 'Flutter apps with real polish, AdMob or subscriptions, and a full Play Store launch.', '$350'],
  ['bot', 'Telegram bots', 'Automation, forwarding, Stars or crypto payments, admin tools and 24/7 hosting.', '$120'],
  ['grid', 'Telegram Mini Apps', 'Full web apps inside Telegram, with wallets, payments and serverless backends.', '$300'],
  ['coin', 'Crypto & Web3', 'Payment gateways, token tools, trackers and wallet integrations.', '$400'],
  ['globe', 'Websites & stores', 'Fast, SEO-ready sites and e-commerce stores that turn visitors into customers.', '$150'],
  ['game', 'Games & AI', 'AR and casual games, LLM features and automations that run on their own.', '$100'],
];

export function Services() {
  return (
    <section id="services" className="sec">
      <div className="wrap">
        <div className="sec-head center rv">
          <span className="eyebrow">Services</span>
          <h2 className="h2 grad">One studio. The whole product.</h2>
          <p className="lead">No hand-offs between five freelancers. Design, code, deployment and launch all come from one place.</p>
        </div>
        <div className="svc">
          {services.map(([ic, t, d, p]) => (
            <div key={t} className="card rv"><span className="ic"><Icon n={ic} /></span><b>{t}</b><p>{d}</p><span className="from"><em>from</em> {p}</span></div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- process ---------- */
export function Process() {
  const s = [
    ['Brief', 'You share the idea. You get the scope, a fixed price and a timeline within 24 hours.'],
    ['Design', 'You review a clickable preview before any heavy code is written.'],
    ['Build', 'You get progress builds such as test APKs, live bot links and staging URLs.'],
    ['Launch', 'Deployment, store publishing and handover, with free bug fixes after launch.'],
  ];
  return (
    <section id="process" className="sec" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="sec-head rv">
          <span className="eyebrow">Process</span>
          <h2 className="h2 grad">From idea to live in four steps.</h2>
        </div>
        <div className="proc">{s.map(([t, d]) => (<div key={t} className="card rv"><b>{t}</b><p>{d}</p></div>))}</div>
      </div>
    </section>
  );
}

/* ---------- quote ---------- */
const TYPES = [['Android app', 350], ['Telegram bot', 120], ['Mini App', 300], ['Crypto / Web3', 400], ['Website', 150], ['E-commerce', 250], ['Game', 450], ['AI automation', 100]] as const;
const FEATS = [['User accounts', 60], ['Payments', 90], ['Admin panel', 110], ['AI features', 90], ['Ads (AdMob)', 40], ['Multi-language', 50], ['Custom animations', 70], ['Store publishing', 50]] as const;

export function Quote() {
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
        <div className="sec-head center rv">
          <span className="eyebrow">Pricing</span>
          <h2 className="h2 grad">Price your project in 30 seconds.</h2>
          <p className="lead">Pick what you need and get a range instantly, then send the brief in one click.</p>
        </div>
        <div className="card q rv">
          <div className="q-l">
            <h4>01 — WHAT ARE WE BUILDING?</h4>
            <div className="opts">{TYPES.map(([n], i) => (<button key={n} className={`opt ${type === i ? 'on' : ''}`} onClick={() => setType(i)}>{n}</button>))}</div>
            <h4>02 — FEATURES</h4>
            <div className="opts">{FEATS.map(([n]) => (<button key={n} className={`opt ${feats.includes(n) ? 'on' : ''}`} onClick={() => tog(n)}>{n}</button>))}</div>
            <h4>03 — TIMELINE</h4>
            <div className="opts">
              <button className={`opt ${!fast ? 'on' : ''}`} onClick={() => setFast(false)}>Standard</button>
              <button className={`opt ${fast ? 'on' : ''}`} onClick={() => setFast(true)}>Fast-track +35%</button>
            </div>
          </div>
          <div className="q-r">
            <small>ESTIMATED RANGE</small>
            <div className="q-price grad">${r.lo.toLocaleString()}–${r.hi.toLocaleString()}</div>
            <span className="q-eta">~{r.wk}–{r.wk + 1} weeks · {fast ? 'fast-track' : 'standard'}</span>
            <a className="btn btn-a" href={r.href}>Send this brief →</a>
            <small className="q-note">This is an estimate. The final quote comes after a short chat.</small>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- faq ---------- */
export function FAQ() {
  const f = [
    ['How do payments work?', 'Usually 50% upfront and 50% on delivery. Bigger projects are split into milestones. You can pay in crypto (USDT), by PayPal, by UPI or through the platform you found me on.'],
    ['Do I get the source code?', 'Yes, always. The full source is pushed to your GitHub repository, and you own 100% of it.'],
    ['Can you publish my app on Google Play?', 'Yes. I handle the store listing, privacy policy, signed builds and the closed-testing process through to production approval.'],
    ['Can you build crypto payments into my product?', 'Yes. I build checkouts, payment links and wallet flows on BEP20, TRON and TON, the same stack as Cryptora.'],
    ['What happens after launch?', 'Every project includes a free bug-fix period. After that you can choose monthly maintenance or pay per update.'],
  ];
  return (
    <section id="faq" className="sec" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="sec-head center rv"><span className="eyebrow">FAQ</span><h2 className="h2 grad">Questions, answered.</h2></div>
        <div className="faq rv">{f.map(([q, a]) => (<details key={q}><summary>{q}</summary><p>{a}</p></details>))}</div>
      </div>
    </section>
  );
}
