'use client';

import { useState } from 'react';

/* Cryptora: same address, different amounts */
const ORDERS = [['Order 1041', '250.01'], ['Order 1042', '250.02'], ['Order 1043', '250.03']];
export function Match() {
  const [paid, setPaid] = useState<number[]>([]), [last, setLast] = useState(-1);
  return (
    <div className="dm bit">
      <p>Three customers owe 250 USDT to the same wallet. Pay as any of them.</p>
      <ul className="bit-o">{ORDERS.map(([o, a], i) => <li key={o} className={paid.includes(i) ? 'on' : ''}><span>{o}</span><b>{a} USDT</b><button className="dm-b" disabled={paid.includes(i)} onClick={() => { setPaid((x) => [...x, i]); setLast(i); }}>{paid.includes(i) ? 'Paid' : 'Send'}</button></li>)}</ul>
      <p role="status">{last < 0 ? 'The gateway is watching the wallet.' : `${ORDERS[last][1]} USDT arrived. Only ${ORDERS[last][0].toLowerCase()} asked for that amount, so it is marked as paid.`}{paid.length === 3 && <> <button className="bit-r" onClick={() => { setPaid([]); setLast(-1); }}>Start again</button></>}</p>
      <small>A simplified example. The real difference between amounts depends on the coin.</small>
    </div>
  );
}

/* AutoForward: 3% short, but at most $0.30, still counts */
export function Short() {
  const due = 5, [v, setV] = useState(490), got = v / 100, gap = Math.round((due - got) * 100) / 100, ok = Math.min(due * 0.03, 0.3);
  const [t, s] = gap < 0 ? ['Paid. The admin is told about the extra.', 'extra'] : gap === 0 ? ['Paid in full.', 'ok'] : gap <= ok ? ['Paid. The missing cents count as the exchange’s fee.', 'ok'] : ['The money is kept safe, and the user is asked only for the rest.', 'less'];
  return (
    <div className="dm bit">
      <label htmlFor="sh">The plan costs $5.00. How much arrives?</label>
      <input id="sh" type="range" min={300} max={600} step={5} value={v} onChange={(e) => setV(+e.target.value)} />
      <div className={`bit-v ${s}`} role="status"><b>${got.toFixed(2)}</b><span>{t}{s === 'less' && <> Still to pay: <strong>${gap.toFixed(2)}</strong>.</>}</span></div>
      <small>A payment up to 3% short is accepted, and never more than $0.30 short. One transfer can never pay for two orders.</small>
    </div>
  );
}

/* PDF Kitchen: the file's journey */
export function Journey() {
  const [mine, setMine] = useState(false), A = mine ? ['Your phone', 'Unlocked on your phone', 'Saved on your phone'] : ['Your phone', 'Uploaded', 'A company’s server', 'Downloaded', 'Your phone'];
  return (
    <div className="dm bit">
      <div className="bit-t" role="group" aria-label="Choose a tool"><button aria-pressed={!mine} onClick={() => setMine(false)}>A typical PDF website</button><button aria-pressed={mine} onClick={() => setMine(true)}>PDF Kitchen</button></div>
      <ol className="bit-j" key={String(mine)}>{A.map((x, i) => <li key={i} className={!mine && i > 0 && i < 4 ? 'out' : ''} style={{ animationDelay: `${i * 0.12}s` }}>{x}</li>)}</ol>
      <p role="status">{mine ? 'The file never leaves the phone.' : 'The file sits on a computer you do not control. You have to trust them to delete it.'}</p>
    </div>
  );
}
