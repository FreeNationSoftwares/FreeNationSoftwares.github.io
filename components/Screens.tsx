import React from 'react';

/* All app screens are designed at 260 x 550 px and scaled by the container. */

const Status = ({ dark = false }: { dark?: boolean }) => (
  <div className={`st ${dark ? 'st-d' : ''}`}>
    <span>9:41</span>
    <span>▂▄▆ ◔</span>
  </div>
);

function Unpass() {
  const tools = [
    ['🔓', 'Unlock'], ['🧩', 'Merge'], ['🗜️', 'Compress'],
    ['🖼️', 'Img → PDF'], ['✂️', 'Split'], ['🔁', 'Rotate'],
  ];
  return (
    <div className="sc sc-unpass">
      <Status />
      <div className="su-h"><b>Unpass</b><span className="su-b">🔒 On-device</span></div>
      <div className="su-drop">
        <div className="su-ic">↑</div>
        <b>Drop a PDF</b>
        <small>Files never leave your phone</small>
      </div>
      <div className="su-g">
        {tools.map(([e, n]) => (<div key={n}><i>{e}</i><span>{n}</span></div>))}
      </div>
      <div className="su-recent">
        <small>RECENT</small>
        <div><span>📄 invoice_sample.pdf</span><em>Unlocked</em></div>
        <div><span>📄 report_q3.pdf</span><em>Merged</em></div>
      </div>
    </div>
  );
}

function Jyotara() {
  const signs = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'];
  return (
    <div className="sc sc-jyo">
      <Status dark />
      <small className="sj-hi">Good evening ✦</small>
      <b className="sj-t">Your cosmic day</b>
      <svg viewBox="0 0 200 200" className="sj-wheel">
        <circle cx="100" cy="100" r="92" fill="none" stroke="rgba(255,255,255,.25)" />
        <circle cx="100" cy="100" r="68" fill="none" stroke="rgba(255,255,255,.18)" />
        <circle cx="100" cy="100" r="30" fill="url(#g)" />
        <defs>
          <radialGradient id="g"><stop offset="0" stopColor="#ffd27a" /><stop offset="1" stopColor="#ff7ab6" stopOpacity=".2" /></radialGradient>
        </defs>
        {signs.map((s, i) => {
          const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
          return (
            <g key={s}>
              <line x1={100 + Math.cos(a) * 68} y1={100 + Math.sin(a) * 68} x2={100 + Math.cos(a) * 92} y2={100 + Math.sin(a) * 92} stroke="rgba(255,255,255,.18)" />
              <text x={100 + Math.cos(a + 0.26) * 80} y={100 + Math.sin(a + 0.26) * 80 + 4} fontSize="11" fill="#e9dcff" textAnchor="middle">{s}</text>
            </g>
          );
        })}
      </svg>
      <div className="sj-card"><b>☽ Moon in Pisces</b><span>Intuition is high. Trust slow decisions today.</span></div>
      <div className="sj-row">
        <div><b>82%</b><span>Love</span></div>
        <div><b>74%</b><span>Career</span></div>
        <div><b>90%</b><span>Mood</span></div>
      </div>
      <div className="sj-ask">Ask AI Guru ✦</div>
    </div>
  );
}

function Sillage() {
  return (
    <div className="sc sc-sil">
      <Status dark />
      <div className="sl-nav"><span>☰</span><b>SILLAGE</b><span>👜</span></div>
      <div className="sl-bottle"><i className="cap" /><i className="neck" /><i className="body"><em>S</em></i></div>
      <small className="sl-col">NOIR COLLECTION</small>
      <h4>Wear the moment.</h4>
      <div className="sl-notes">
        <div><small>TOP</small><span>Bergamot</span></div>
        <div><small>HEART</small><span>Rose</span></div>
        <div><small>BASE</small><span>Oud</span></div>
      </div>
      <div className="sl-buy"><span>50 ml · Eau de Parfum</span><b>Add to bag</b></div>
    </div>
  );
}

function Dewra() {
  return (
    <div className="sc sc-dew">
      <Status />
      <div className="dw-nav"><b>dewra</b><span>🛒 1</span></div>
      <div className="dw-ban">✦ Use code GLOW10 for 10% off</div>
      <div className="dw-hero">
        <div className="dw-tube"><i /><span>GLOW<br />FIZZ</span></div>
        <div className="dw-tab" />
      </div>
      <b className="dw-t">Glow Fizz · Glutathione</b>
      <small className="dw-s">Effervescent tablets · 30 days</small>
      <div className="dw-chips"><span>Vitamin C</span><span>Orange</span><span>Daily</span></div>
      <div className="dw-btn">Add to cart →</div>
    </div>
  );
}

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

function Shine() {
  return (
    <div className="sc sc-shine">
      <Status />
      <div className="sh-nav"><b>✦ Shine Society</b><span>☰</span></div>
      <h4>Sparkling homes, booked in 60 seconds.</h4>
      <div className="sh-f">
        <label>ZIP code<span>90210</span></label>
        <div className="sh-2"><label>Bedrooms<span>2</span></label><label>Baths<span>1</span></label></div>
        <label>Service<span>Deep clean</span></label>
        <div className="sh-btn">Get my instant quote →</div>
      </div>
      <div className="sh-t">✓ Vetted cleaners · ✓ Easy online booking</div>
    </div>
  );
}

const map: Record<string, () => React.JSX.Element> = {
  unpass: Unpass, jyotara: Jyotara, sillage: Sillage, dewra: Dewra, autoforward: AutoForward,
  rugguard: RugGuard, autopost: AutoPost, shine: Shine,
};

export function Screen({ id }: { id: string }) {
  const C = map[id] ?? Unpass;
  return <C />;
}

/* 2D phone frame (280 x 570 at scale 1) */
export function Phone({ id, scale = 1 }: { id: string; scale?: number }) {
  return (
    <div className="phone-box" style={{ width: 280 * scale, height: 570 * scale }}>
      <div className="phone" style={{ transform: `scale(${scale})` }}>
        <div className="notch" />
        <div className="scr"><Screen id={id} /></div>
      </div>
    </div>
  );
}
