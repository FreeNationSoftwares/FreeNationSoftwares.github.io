'use client';

import { useEffect, useRef, useState } from 'react';

/* RugGuard's checks and point system on three invented tokens. Penalties: low 5, medium 12, high 25, critical 60. */
const PTS = { ok: 0, low: 5, medium: 12, high: 25, critical: 60 } as const;
type F = [keyof typeof PTS, string, string];
type Token = { s: string; n: string; say: string; c: [string, string, string]; trap?: boolean; f: F[] };
const TOKENS: Token[] = [
  { s: 'MOONCAT', n: 'Moon Cat', say: 'Up 900% today. Everyone is buying.', c: ['#ffd23f', '#e08a00', '#7a4300'], trap: true, f: [
    ['critical', 'Honeypot', 'You can buy this token, but you cannot sell it.'], ['critical', 'Extreme sell tax', '99% of every sale goes to the owner.'], ['high', 'Liquidity not locked', 'The developer can pull the pool any time.'], ['high', 'Hidden owner', 'Someone keeps secret control of the contract.'], ['low', 'Brand new token', 'Trading started 2 h ago.']] },
  { s: 'HYPEDOG', n: 'Hype Dog', say: 'A famous account just posted about it.', c: ['#ff9d6b', '#d9541e', '#6f2204'], f: [
    ['ok', 'Not a honeypot', 'Selling looks possible.'], ['ok', 'Contract verified', 'The source code is public.'], ['medium', 'Mintable', 'New tokens can be created at any time.'], ['medium', 'Concentrated holders', 'Top wallets own 41% of the tokens.'], ['low', 'Brand new token', 'Trading started 9 h ago.']] },
  { s: 'STEADY', n: 'Steady Coin', say: 'Nobody is talking about this one.', c: ['#8fe0ff', '#2f83d6', '#0b3566'], f: [
    ['ok', 'Not a honeypot', 'Selling looks possible.'], ['ok', 'Liquidity locked', '97% of the pool is locked or burned.'], ['ok', 'Contract verified', 'The source code is public.'], ['ok', 'Ownership renounced', 'No owner can change the contract.'], ['low', 'Trading cooldown', 'Limits how often you can trade.']] },
];
const total = (t: Token, n = t.f.length) => { const v = Math.max(0, 100 - t.f.slice(0, n).reduce((s, x) => s + PTS[x[0]], 0)); return t.trap && n ? Math.min(5, v) : v; };
const level = (v: number) => (v < 45 ? 'bad' : v < 75 ? 'mid' : 'good');
const ASKS = ['Can you sell it again?', 'What does a sale cost?', 'Is the money locked in?', 'Who controls the contract?', 'Who holds most of it?'];
const VERDICT = { bad: 'High risk. Stay away.', mid: 'Caution. Know what you are buying.', good: 'Low risk.' };

export default function Scan() {
  const [i, setI] = useState(0), [n, setN] = useState(-1); // -1 not scanned, 0.. findings shown
  const t = TOKENS[i], busy = n >= 0 && n < t.f.length, done = n === t.f.length, score = n < 0 ? 100 : total(t, n), lv = level(score);
  const coin = useRef<HTMLDivElement>(null), list = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!busy) return; const h = setTimeout(() => setN(n + 1), n === 0 ? 1100 : 620); return () => clearTimeout(h); }, [n, busy]);
  // on a phone the findings sit below the button, so bring them up once they start
  useEffect(() => { if (n === 1 && innerWidth < 961) list.current?.scrollIntoView({ block: 'end', behavior: 'smooth' }); }, [n]);
  const pick = (k: number) => { if (busy) return; setI(k); setN(-1); };
  const face = <span>{t.s[0]}</span>;
  return (
    <div className="dm dm-r" onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); coin.current?.style.setProperty('--mx', String((e.clientX - r.left) / r.width - 0.5)); coin.current?.style.setProperty('--my', String((e.clientY - r.top) / r.height - 0.5)); }}>
      <div className="sc-l">
        <p className="sc-q">Which one would you buy?</p>
        <div className="sc-p" role="group" aria-label="Pick a token">{TOKENS.map((x, k) => <button key={x.s} aria-pressed={k === i} disabled={busy} onClick={() => pick(k)}><b>${x.s}</b>{x.say}</button>)}</div>
        <button className="dm-b" disabled={busy} onClick={() => (done ? pick((i + 1) % 3) : setN(0))}>{busy ? 'Scanning…' : done ? 'Try the next one' : `Scan $${t.s}`}</button>
        <small>These tokens do not exist. The checks and the points are RugGuard&apos;s own.</small>
      </div>
      <div className={`sc-s ${busy ? 'busy' : ''} ${done ? lv : ''}`} aria-hidden="true">
        <div className="coin" ref={coin} key={t.s} style={{ ['--c1' as any]: t.c[0], ['--c2' as any]: t.c[1], ['--c3' as any]: t.c[2] }}>
          {(done && lv === 'bad' ? ['l', 'r'] : ['w']).map((h) => <div key={h} className={`half ${h}`}>{Array.from({ length: h === 'w' ? 11 : 9 }, (_, k, m = h === 'w' ? 5 : 4) => <i key={k} style={{ transform: `translateZ(${((k - m) / m) * 14}px)` }} />)}<b className="f">{face}</b>{h === 'w' && <b className="k">{face}</b>}</div>)}
        </div>
        <i className="beam" /><i className="flr" />
      </div>
      <div className="sc-r" ref={list}>
        <div className="sc-v"><b className={n < 0 ? '' : lv}>{n < 0 ? '?' : score}</b><span>{n < 0 ? 'Safety score out of 100' : done ? VERDICT[lv] : 'Reading the contract…'}</span></div>
        <ul>{n < 0 ? ASKS.map((q) => <li key={q} className="ask"><i style={{ background: 'rgba(255,255,255,.3)' }}>?</i>{q}</li>) : t.f.map(([k, a, b], x) => <li key={a} className={x < n ? `on ${k === 'ok' ? 'good' : k === 'low' || k === 'medium' ? 'mid' : 'bad'}` : ''} aria-hidden={x >= n}><i>{k === 'ok' ? '✓' : '!'}</i><div><b>{a}</b>{b}</div><em>{PTS[k] ? `−${PTS[k]}` : 'OK'}</em></li>)}</ul>
        <p className="sr" aria-live="polite">{done ? `$${t.s} scored ${score} out of 100. ${VERDICT[lv]}` : ''}</p>
      </div>
    </div>
  );
}
