'use client';

import dynamic from 'next/dynamic';
import { projects, statusLabel } from '@/lib/projects';
import { Phone } from './Screens';
import { Split } from './Chrome';
import { useLowPower } from '@/lib/hooks';

const CoinsScene = dynamic(() => import('./Objects3D').then((m) => m.CoinsScene), { ssr: false });
const StoreScene = dynamic(() => import('./Objects3D').then((m) => m.StoreScene), { ssr: false });

const skills = [
  ['On-chain analysis', 'Reading wallets, liquidity and token contracts to see what is really happening.'],
  ['Token security', 'Spotting rug-pull and scam patterns before money goes in.'],
  ['Whale & smart-money tracking', 'Following the large wallets that move markets.'],
  ['Market research & content', 'Turning market moves into clear, daily content.'],
  ['Telegram & TON Web3', 'Mini Apps, bots and wallets built where crypto users already are.'],
  ['Trading tools & bots', 'Dashboards, alerts and automations for traders.'],
];

export function CryptoSection() {
  const low = useLowPower();
  const crypto = ['cryptora', 'rugguard', 'cryptotax', 'autopost'].map((id) => projects.find((p) => p.id === id)!);
  return (
    <section id="crypto" className="crypto-sec">
      <div className="wrap">
        <div className="sec-head reveal">
          <p className="eyebrow">(03) — Crypto & Web3</p>
          <h2 className="display wipe"><Split text="Crypto " /><em><Split text="expert." /></em><br /><Split text="Builder first." /></h2>
          <p className="lead">I don&apos;t only build for crypto, I live in it. Every crypto product here, from a live payment gateway to scam detection and tax tools, comes from a real understanding of how markets, tokens and traders actually work.</p>
        </div>
        <div className="cr-grid">
          <div className="cr-skills">
            {skills.map(([t, d], i) => (
              <div key={t} className="cr-skill reveal">
                <span className="mono">{String(i + 1).padStart(2, '0')}</span>
                <div><b>{t}</b><p>{d}</p></div>
              </div>
            ))}
          </div>
          <div className="cr-3d">
            {low === false ? <CoinsScene /> : (<div className="css3d"><div className="cc-ring" /><div className="cc-coin">◎</div><div className="cc-coin">◆</div><div className="cc-coin">⬡</div></div>)}
          </div>
        </div>
        <div className="cr-proj">
          {crypto.map((p) => (
            <a key={p.id} href={`/work/${p.id}/`} className="cr-card reveal" style={{ ['--ac' as any]: p.accent }}>
              <span className={`pill pill-${p.status}`}>{statusLabel[p.status]}</span>
              <h3 className="serif">{p.name}</h3>
              <p>{p.kind}</p>
              <span className="cr-go">Case study →</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

export function StoreShowcase() {
  const low = useLowPower();
  const [a, b] = ['sillage', 'dewra'].map((id) => projects.find((p) => p.id === id)!);
  const Card = ({ p }: { p: typeof a }) => (
    <a href={`/work/${p.id}/`} className="st-card reveal" style={{ ['--ac' as any]: p.accent }}>
      <div className="st-ph"><Phone id={p.id} scale={0.55} /></div>
      <small className="mono">{p.plat} · {p.year}</small>
      <h3 className="serif">{p.name}</h3>
      <p>{p.kind}</p>
      <span className="cr-go">Case study →</span>
    </a>
  );
  return (
    <section id="stores" className="stores-sec">
      <div className="wrap">
        <div className="sec-head reveal">
          <p className="eyebrow">(04) — Commerce</p>
          <h2 className="display wipe"><Split text="Stores that " /><em><Split text="sell." /></em></h2>
          <p className="lead">Premium e-commerce brands built from scratch, from a luxury perfume house to a glow-supplement D2C store.</p>
        </div>
        <div className="st-grid">
          <Card p={a} />
          <div className="st-3d">{low === false ? <StoreScene /> : (<div className="css3d"><div className="cs-bottle"><i className="cap" /><i className="neck" /><i className="body">S</i></div><div className="cs-tab" />{[['10px', '10px', '0s'], ['40px', '7px', '.8s'], ['70px', '12px', '1.6s'], ['25px', '6px', '2.2s']].map(([x, sz, d], i) => (<i key={i} className="cs-bub" style={{ ['--x' as any]: x, ['--s' as any]: sz, ['--d' as any]: d }} />))}</div>)}</div>
          <Card p={b} />
        </div>
      </div>
    </section>
  );
}
