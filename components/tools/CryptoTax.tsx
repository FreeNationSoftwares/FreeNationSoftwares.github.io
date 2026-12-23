'use client';

import { useState } from 'react';
import { tax } from '@/lib/tax';

type Row = { id: number; coin: string; buy: string; sell: string };
const START: Row[] = [{ id: 1, coin: 'Bitcoin', buy: '100000', sell: '160000' }, { id: 2, coin: 'A memecoin', buy: '50000', sell: '10000' }];
const n = (v: string) => { const x = Number(v.replace(/[^0-9.]/g, '')); return Number.isFinite(x) ? Math.min(x, 1e12) : 0; };
const inr = (v: number) => `${v < 0 ? '−' : ''}₹${Math.abs(Math.round(v)).toLocaleString('en-IN')}`;

export default function CryptoTax() {
  const [rows, setRows] = useState(START), [tds, setTds] = useState(true);
  const set = (id: number, k: 'coin' | 'buy' | 'sell', v: string) => setRows((r) => r.map((x) => (x.id === id ? { ...x, [k]: k === 'coin' ? v : v.replace(/[^0-9.]/g, '') } : x)));
  const r = tax(rows.map((x) => ({ coin: x.coin, buy: n(x.buy), sell: n(x.sell) })), tds), sample = rows === START;
  return (
    <div className="dm tx2">
      <div className="tx2-l">
        <h2>Your sales this year</h2>
        <p>{sample ? 'These are example numbers. Type your own.' : 'One line for each sale. Swapping one coin for another counts as a sale.'}</p>
        <div className="tx2-h" aria-hidden="true"><span>Coin</span><span>Bought for ₹</span><span>Sold for ₹</span></div>
        <ul>{rows.map((x, i) => (
          <li key={x.id}>
            <input aria-label={`Coin ${i + 1}`} value={x.coin} maxLength={30} onChange={(e) => set(x.id, 'coin', e.target.value)} placeholder="Coin" />
            <input aria-label={`Sale ${i + 1}, bought for in rupees`} inputMode="decimal" value={x.buy} onChange={(e) => set(x.id, 'buy', e.target.value)} placeholder="Bought for" />
            <input aria-label={`Sale ${i + 1}, sold for in rupees`} inputMode="decimal" value={x.sell} onChange={(e) => set(x.id, 'sell', e.target.value)} placeholder="Sold for" />
            <button aria-label={`Remove sale ${i + 1}`} disabled={rows.length === 1} onClick={() => setRows((r) => r.filter((y) => y.id !== x.id))}>×</button>
          </li>))}</ul>
        <button className="tx2-a" disabled={rows.length >= 50} onClick={() => setRows((r) => [...r, { id: Math.max(...r.map((x) => x.id)) + 1, coin: '', buy: '', sell: '' }])}>Add a sale</button>
        <label className="tg"><input type="checkbox" checked={tds} onChange={(e) => setTds(e.target.checked)} /><i />The exchange already cut 1% TDS on these sales</label>
      </div>
      <div className="tx2-r">
        <span>Your tax</span>
        <strong role="status">{inr(r.total)}</strong>
        <p>{r.total === 0 ? 'No profitable sale, so no tax on these.' : r.loss > 0 ? `You really made ${inr(r.net)}, but you are taxed on ${inr(r.gain)}. Your ${inr(r.loss)} loss does not count.` : `You are taxed on ${inr(r.gain)} of profit.`}</p>
        <dl>
          <div><dt>30% tax</dt><dd>{inr(r.base)}</dd></div>
          <div><dt>4% cess</dt><dd>{inr(r.cess)}</dd></div>
          {tds && <div><dt>TDS already cut</dt><dd>{r.cut ? inr(-r.cut) : inr(0)}</dd></div>}
          <div className="sum"><dt>{r.left < 0 ? 'Extra TDS you can claim' : 'Left to pay'}</dt><dd>{inr(Math.abs(r.left))}</dd></div>
        </dl>
      </div>
      <small>Rules for 1 April 2026 to 31 March 2027. Only the price you paid is deducted, not exchange or gas fees. Surcharge for incomes above ₹50 lakh is not included. This is an estimate, not tax advice, so please check with a CA before you file. Nothing you type leaves this page. <a href="https://www.incometaxindia.gov.in/documents/20117/42998/Taxation-of-Virtual-Digital-Asset-VDA_2026-01-06_06-43-57_cfe04a_en.pdf/153706c8-7b5c-77d4-fc56-624c50ece1b0" target="_blank" rel="noopener">Read the Income Tax Department’s guide</a></small>
    </div>
  );
}
