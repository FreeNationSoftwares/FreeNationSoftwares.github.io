'use client';

import { useEffect, useRef, useState } from 'react';
import { scan, short, level, PTS, CHAINS, ScanError, type Report } from '@/lib/scan';

const TRY = [['PEPE', '0x6982508145454Ce325dDbE47a25d4ec3d2311933'], ['BONK', 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263']];
const SAY = { bad: 'High risk. Stay away.', mid: 'Caution. Read the points below.', good: 'No big warning signs found.' };
const usd = (v: number) => (v >= 1 ? `$${v.toLocaleString('en-US', { maximumFractionDigits: 2 })}` : `$${v.toPrecision(3).replace(/e.*/, '')}`);
const price = (v: number) => (v > 0 && v < 0.0001 ? `$${v.toFixed(12).replace(/0+$/, '')}` : usd(v));

export default function TokenCheck() {
  const [q, setQ] = useState(''), [busy, setBusy] = useState(false), [err, setErr] = useState(''), [r, setR] = useState<Report | null>(null), run = useRef(0), out = useRef<HTMLDivElement>(null);
  const go = async (v: string) => {
    const n = ++run.current; setBusy(true); setErr(''); setR(null);
    try { const x = await scan(v); if (n === run.current) setR(x); } catch (e) { if (n === run.current) setErr(e instanceof ScanError ? e.message : 'Something went wrong. Please try again.'); }
    if (n === run.current) setBusy(false);
  };
  // a link such as ?a=0x… opens with the answer
  useEffect(() => { const a = new URLSearchParams(location.search).get('a'); if (a) { setQ(a.slice(0, 200)); go(a.slice(0, 200)); } }, []);
  useEffect(() => { if (r && innerWidth < 900) out.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, [r]);
  const lv = r?.score != null ? level(r.score) : null;
  return (
    <div className="dm tk">
      <form onSubmit={(e) => { e.preventDefault(); if (q.trim() && !busy) go(q); }}>
        <label htmlFor="tk">Contract address, or a DexScreener or pump.fun link</label>
        <div className="tk-r"><input id="tk" value={q} onChange={(e) => setQ(e.target.value)} placeholder="0x… or Solana address" autoComplete="off" autoCapitalize="off" spellCheck={false} maxLength={300} /><button className="dm-b" disabled={busy || !q.trim()}>{busy ? 'Checking…' : 'Check it'}</button></div>
        <p className="tk-e">Try {TRY.map(([n, a]) => <button key={n} type="button" disabled={busy} onClick={() => { setQ(a); go(a); }}>{n}</button>)}</p>
      </form>
      <div ref={out} className="tk-o" aria-live="polite" aria-busy={busy}>
        {busy && <p className="tk-w">Reading the contract, the pool and the biggest wallets…</p>}
        {err && <p className="tk-x" role="alert">{err}</p>}
        {r && <>
          <div className="tk-n"><h2>{r.name}{r.symbol && ` (${r.symbol})`}</h2><p>{[CHAINS[r.chain], r.price != null && price(r.price), r.liq != null && `$${short(r.liq)} liquidity`].filter(Boolean).join(', ')}</p></div>
          <div className="sc-r">
            <div className="sc-v"><b className={lv ?? ''}>{r.score ?? '?'}</b><span>{lv ? SAY[lv] : 'The contract scanners did not answer, so there is no score. Try again in a minute.'}</span></div>
            <ul>{r.flags.map(([k, a, b]) => <li key={a} className={`on ${k === 'ok' ? 'good' : k === 'low' || k === 'medium' ? 'mid' : 'bad'}`}><i>{k === 'ok' ? '✓' : '!'}</i><div><b>{a}</b>{b}</div>{r.score != null && <em>{PTS[k] ? `−${PTS[k]}` : 'OK'}</em>}</li>)}</ul>
          </div>
          <p className="tk-s">Data from {r.sources.join(', ')}.{r.url && <> <a href={r.url} target="_blank" rel="noopener">See the chart</a></>}</p>
        </>}
      </div>
      <small>An automatic check can miss a scam, and a good score is not advice to buy. The address you paste is sent to the public scanners named in the result. For alerts and whale tracking, <a href="https://t.me/RugGuardKuroBot" target="_blank" rel="noopener">open RugGuard</a>.</small>
    </div>
  );
}
