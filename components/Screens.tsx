import React from 'react';

/* All app screens are designed at 260 x 550 px and scaled by the container. */

const Status = ({ dark = false }: { dark?: boolean }) => (
  <div className={`st ${dark ? 'st-d' : ''}`}>
    <span>9:41</span>
    <span>▂▄▆ ◔</span>
  </div>
);

function AutoForward() {
  return (
    <div className="sc sc-tg">
      <Status />
      <div className="tg-h"><span className="tg-av">AF</span><div><b>AutoForward AI</b><small>bot</small></div></div>
      <div className="tg-body">
        <div className="tg-m">👋 Welcome! Let&apos;s set up auto-forwarding.</div>
        <div className="tg-m me">/newrule</div>
        <div className="tg-m">
          Source: @market_alerts<br />Target: @my_channel<br />Filters: 3 active
          <div className="tg-btns"><span>✅ Activate</span><span>✏️ Edit</span></div>
        </div>
        <div className="tg-m">✅ Rule is live. 128 messages forwarded today.</div>
      </div>
      <div className="tg-in"><span>Message</span><i>➤</i></div>
    </div>
  );
}

function RugGuard() {
  return (
    <div className="sc sc-rug">
      <Status dark />
      <div className="rg-h"><b>RugGuard</b><span>🐱</span></div>
      <div className="rg-tok"><span>$SAMPLE</span><em>SOL</em></div>
      <svg viewBox="0 0 120 120" className="rg-g">
        <circle cx="60" cy="60" r="48" fill="none" stroke="#2a2a2a" strokeWidth="10" />
        <circle cx="60" cy="60" r="48" fill="none" stroke="#f5c518" strokeWidth="10" strokeDasharray="54 302" strokeLinecap="round" transform="rotate(-90 60 60)" />
        <text x="60" y="58" textAnchor="middle" fill="#fff" fontSize="22" fontWeight="700">18</text>
        <text x="60" y="76" textAnchor="middle" fill="#9a9a9a" fontSize="9">LOW RISK</text>
      </svg>
      <div className="rg-l">
        <div><span>Liquidity locked</span><i className="ok">✓</i></div>
        <div><span>Mint disabled</span><i className="ok">✓</i></div>
        <div><span>Top 10 holders 18%</span><i className="wn">!</i></div>
      </div>
      <div className="rg-w">🐋 Whale bought $240K · 2m ago</div>
    </div>
  );
}

function AutoPost() {
  const lines = [
    ['✓', 'fetch headlines', '12'], ['✓', 'rank by impact', 'top 1'], ['✓', 'write post · AI', '0.9s'],
    ['✓', 'publish → crypto feed', '200'], ['✓', 'publish → X', '200'], ['◷', 'next run', '20:30'],
  ];
  return (
    <div className="sc sc-term">
      <Status dark />
      <div className="tm-h"><span /><span /><span /><b>autopost.yml</b></div>
      <div className="tm-b">
        <div className="tm-run">▶ Run #284 · scheduled</div>
        {lines.map(([a, b, c]) => (<div key={b}><i>{a}</i><span>{b}</span><em>{c}</em></div>))}
        <div className="tm-post">
          <small>GENERATED POST</small>
          <p>Market update: today&apos;s biggest move, explained in 3 lines. 🧵</p>
        </div>
      </div>
    </div>
  );
}

function LaserBlitz() {
  return (
    <div className="sc sc-lb">
      <div className="lb-cam" />
      <Status dark />
      <div className="lb-hud"><span>❤ 72</span><b>ZOMBIE MODE</b><span>⚡ 18/30</span></div>
      <div className="lb-x"><i /><i /><em /></div>
      <div className="lb-z" />
      <div className="lb-kill">+100 HEADSHOT</div>
      <div className="lb-sc"><div><small>SCORE</small><b>2,480</b></div><div><small>WAVE</small><b>7</b></div></div>
      <div className="lb-fire">FIRE</div>
    </div>
  );
}

function CryptoTax() {
  const rows = [['₿', 'Bitcoin', '₹4,12,300', '+12.4%'], ['Ξ', 'Ethereum', '₹1,86,750', '+8.1%'], ['◎', 'Solana', '₹54,200', '-2.3%']];
  return (
    <div className="sc sc-tax">
      <Status />
      <div className="tx-h"><b>Portfolio</b><span>FY 2025-26</span></div>
      <div className="tx-tot"><small>Total value</small><b>₹6,53,250</b><span>▲ ₹58,410 this year</span></div>
      <div className="tx-due"><div><small>Estimated tax</small><b>₹17,523</b></div><span>Get report →</span></div>
      <div className="tx-list">{rows.map(([i, n, v, c]) => (<div key={n}><em>{i}</em><span>{n}</span><b>{v}</b><i className={c.startsWith('-') ? 'dn' : ''}>{c}</i></div>))}</div>
      <div className="tx-sync">⟳ 3 wallets · 2 exchanges synced</div>
    </div>
  );
}

const map: Record<string, () => React.JSX.Element> = {
  autoforward: AutoForward, rugguard: RugGuard, autopost: AutoPost, laserblitz: LaserBlitz, cryptotax: CryptoTax,
};

export function Screen({ id }: { id: string }) {
  const C = map[id] ?? AutoForward;
  return <C />;
}

/* phone frame, sized by CSS width (--w). Shows a real screenshot, or the drawn screen for projects without one. */
export function Phone({ shot, id, w = 240, alt = '', eager }: { shot?: string; id?: string; w?: number; alt?: string; eager?: boolean }) {
  return (
    <div className="ph" style={{ ['--w' as any]: `${w}px` }}>
      {shot
        ? <img src={`/shots/${shot}.webp`} width={520} height={1100} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" />
        : <div className="ph-draw" aria-hidden="true" style={{ transform: `scale(${(w * 0.94) / 260})` }}><Screen id={id!} /></div>}
    </div>
  );
}

export function Wide({ shot, alt }: { shot: string; alt: string }) {
  return <div className="wide"><img src={`/shots/${shot}.webp`} width={1440} height={900} alt={alt} loading="lazy" decoding="async" /></div>;
}
