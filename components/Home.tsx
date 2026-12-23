'use client';

import { useEffect, useMemo, useState } from 'react';
import { projects, statusText, EMAIL, type Project } from '@/lib/projects';
import { Phone, Wide } from './Screens';
import Cricket from './Cricket';
import Checkout from './Checkout';
import Forward from './Forward';
import Scan from './Scan';
import Perfume from './Perfume';
import dynamic from 'next/dynamic';

const Invasion = dynamic(() => import('./Invasion'), { ssr: false });

const get = (id: string) => projects.find((p) => p.id === id)!;

/* ---------- playable demos ---------- */
export function Play() {
  const [war, setWar] = useState(false);
  const [beat, setBeat] = useState(0);
  // a shared score card links here with the score to beat
  useEffect(() => { const n = Number(new URLSearchParams(location.search).get('beat')); if (Number.isInteger(n) && n > 0 && n < 100000) setBeat(n); }, []);
  return (
    <section id="play" className="sec">
      <div className="wrap">
        <div className="sec-head rv">
          <h2 className="h2">Don&apos;t take my word for it. Play.</h2>
          <p className="lead">Pieces of my own products, running right here in your browser.</p>
        </div>
        <div className="play">
          <div className="rv"><Cricket /><h3>Bouncer AI</h3><p>Swing as the ball reaches the bat. Fans see this animation in the app when a real ball is bowled.</p></div>
          <div className="rv"><Checkout /><h3>Cryptora</h3><p>Go through a crypto payment from start to finish, the way a shop&apos;s customer would.</p></div>
          <div className="rv span" id="drones">
            <div className="dm dm-l">
              <div><strong>{beat ? <>A friend scored {beat.toLocaleString('en-US')}.<br />Beat that.</> : <>This game puts drones in your room.<br />Or on this page.</>}</strong><button className="dm-b" onClick={() => setWar(true)}>Release the drones</button><small>About 30 seconds. The page survives, I promise.</small></div>
              <img src="/play/lb_ship.webp" className="ship" width={640} height={420} alt="" loading="lazy" />
              <i className="dr a" /><i className="dr b" /><i className="dr c" />
            </div>
            <h3>LaserBlitz AR</h3><p>In the app they fly around your real room through the camera. Same drones, same ship, same rifle.</p>
          </div>
          <div className="rv span"><Scan /><h3>RugGuard</h3><p>Pick a coin and scan it. The one everybody is shouting about is not always the one to buy.</p></div>
          <div className="rv span"><Forward /><h3>AutoForward AI</h3><p>Write a post, flip the switches and see what the bot delivers.</p></div>
        </div>
      </div>
      {war && <Invasion beat={beat} onClose={() => setWar(false)} />}
    </section>
  );
}

/* ---------- work ---------- */
function Label({ p }: { p: Project }) {
  return (
    <div className="pj-t">
      <div><h3>{p.name}</h3><p>{p.kind}</p></div>
      <span className={`st-t s-${p.status}`}>{statusText[p.status]}</span>
    </div>
  );
}

function Panel({ p, full }: { p: Project; full?: boolean }) {
  return (
    <a href={`/work/${p.id}/`} className={`pj rv ${full ? 'full' : ''}`} data-tint={p.tint}>
      <div className={`pj-v ${p.lt ? 'lt' : ''}`} style={{ background: p.tint }}>
        {full && p.wide
          ? <><Wide shot={p.wide[0]} alt={`${p.name} on desktop`} /><div className="over"><Phone shot={p.shots![0]} alt={`${p.name} on a phone`} w={210} /></div></>
          : <div className="duo">{p.shots!.slice(0, 2).map((s) => <Phone key={s} shot={s} alt={`${p.name} screen`} w={230} />)}</div>}
      </div>
      <Label p={p} />
    </a>
  );
}

/* a full-width row of phones, for the game */
function Lineup({ p }: { p: Project }) {
  return (
    <a href={`/work/${p.id}/`} className="pj rv full" data-tint={p.tint}>
      <div className="pj-v line" style={{ background: p.tint }}>
        {p.shots!.slice(0, 5).map((s) => <Phone key={s} shot={s} alt={`${p.name} screen`} w={230} />)}
      </div>
      <Label p={p} />
    </a>
  );
}

const MORE = ['rugguard', 'cryptotax', 'dewra', 'shine', 'autopost'];

export function Work() {
  return (
    <section id="work" className="sec">
      <div className="wrap">
        <div className="sec-head rv">
          <h2 className="h2">Work</h2>
          <p className="lead">Products I design, build and run myself. The label on each one tells you whether it is live or still being built.</p>
        </div>
        <div className="pjs">
          <Panel p={get('cryptora')} full />
          <Panel p={get('bouncer')} />
          <Panel p={get('unpass')} />
          <Lineup p={get('laserblitz')} />
          <Panel p={get('autoforward')} />
          <Panel p={get('jyotara')} />
        </div>
      </div>
      <Perfume />
      <div className="wrap">
        <div className="mini" role="list" aria-label="More projects">
          {MORE.map(get).map((p) => (
            <a key={p.id} role="listitem" href={`/work/${p.id}/`} className="pj rv" data-tint={p.tint}>
              <div className={`pj-v ${p.lt ? 'lt' : ''}`} style={{ background: p.tint }}><Phone shot={p.shots![0]} alt={`${p.name} screen`} w={210} /></div>
              <Label p={p} />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- crypto ---------- */
const skills = [
  ['Crypto payments', 'Checkouts, payment links and wallet flows that settle straight to the merchant.'],
  ['On-chain analysis', 'Reading wallets, liquidity and token contracts to see what is really happening.'],
  ['Token security', 'Spotting rug-pull and scam patterns before money goes in.'],
  ['Whale tracking', 'Following the large wallets that move markets.'],
  ['Telegram and TON', 'Mini Apps, bots and wallets, built where crypto users already are.'],
];

export function Crypto() {
  return (
    <section id="crypto" className="sec">
      <div className="wrap cr">
        <div className="cr-l rv">
          <h2 className="h2">A developer who is also a crypto expert.</h2>
          <p className="lead">I follow these markets every day. You won&apos;t have to explain gas, wallets or rug pulls to me before we start.</p>
          <a className="btn btn-g" href="/work/cryptora/">How Cryptora works</a>
        </div>
        <dl className="cr-r rv">{skills.map(([t, d]) => (<div key={t}><dt>{t}</dt><dd>{d}</dd></div>))}</dl>
      </div>
    </section>
  );
}

/* ---------- services ---------- */
const services = [
  ['Android apps', 'Flutter apps with ads or subscriptions, taken all the way to a Play Store release.', '$350'],
  ['Telegram bots', 'Automation, forwarding, Stars or crypto payments, admin tools and hosting.', '$120'],
  ['Telegram Mini Apps', 'Full web apps inside Telegram, with wallets and payments.', '$300'],
  ['Crypto and Web3', 'Payment gateways, token tools, trackers and wallet integrations.', '$400'],
  ['Websites and stores', 'Fast sites and online stores that are ready for search.', '$150'],
  ['AI and automation', 'AI features and jobs that run on a schedule without you.', '$100'],
];

export function Services() {
  return (
    <section id="services" className="sec">
      <div className="wrap">
        <div className="sec-head rv">
          <h2 className="h2">What I can build for you</h2>
          <p className="lead">One person handles design, code and launch, so nothing gets lost between freelancers.</p>
        </div>
        <div className="svc rv">{services.map(([t, d, p]) => (<div key={t}><b>{t}</b><p>{d}</p><span>from {p}</span></div>))}</div>
      </div>
    </section>
  );
}

/* ---------- process ---------- */
export function Process() {
  const s = [
    ['Brief', 'You share the idea. Within 24 hours you get the scope, a fixed price and a timeline.'],
    ['Design', 'You review a clickable preview before the main build starts.'],
    ['Build', 'You get test APKs, bot links or staging URLs as the work moves.'],
    ['Launch', 'I deploy, publish and hand over the code, then fix bugs for free after launch.'],
  ];
  return (
    <section id="process" className="sec">
      <div className="wrap">
        <h2 className="h2 rv">How a project runs</h2>
        <ol className="proc rv">{s.map(([t, d]) => (<li key={t}><b>{t}</b><p>{d}</p></li>))}</ol>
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
        <div className="sec-head rv">
          <h2 className="h2">Price your project in 30 seconds.</h2>
          <p className="lead">Pick what you need, see a range, then send the brief in one click.</p>
        </div>
        <div className="card q rv">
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
    ['Can you build crypto payments into my product?', 'Yes. I build checkouts, payment links and wallet flows, using what I built for Cryptora.'],
    ['What happens after launch?', 'Every project includes a free bug-fix period. After that you can choose monthly maintenance or pay per update.'],
  ];
  return (
    <section id="faq" className="sec">
      <div className="wrap faq-g">
        <h2 className="h2 rv">Questions clients ask</h2>
        <div className="faq rv">{f.map(([q, a]) => (<details key={q}><summary>{q}</summary><p>{a}</p></details>))}</div>
      </div>
    </section>
  );
}
