'use client';

import { useEffect, useState } from 'react';

/* Simulated Cryptora checkout. No address, no wallet, no network call. */
const COINS = [['USDT', 'TRON', 19], ['USDC', 'Base', 12], ['USDT', 'BNB Chain', 15], ['USDC', 'Solana', 32]] as const;
const STEPS = ['Send', 'Detected', 'Confirming', 'Confirmed'];

export default function Checkout() {
  const [coin, setCoin] = useState(0);
  const [step, setStep] = useState(0);
  const [conf, setConf] = useState(0);
  const [asset, net, need] = COINS[coin];

  useEffect(() => {
    if (step === 1) { const t = setTimeout(() => setStep(2), 1300); return () => clearTimeout(t); }
    if (step === 2) {
      if (conf >= need) { const t = setTimeout(() => setStep(3), 350); return () => clearTimeout(t); }
      const t = setTimeout(() => setConf((c) => c + 1), 2600 / need); return () => clearTimeout(t);
    }
  }, [step, conf, need]);

  const reset = () => { setStep(0); setConf(0); };
  return (
    <div className="dm dm-p">
      <div className="dm-top"><b>250.00 {asset}</b><span>to Northwind Goods, a sample shop</span></div>
      <fieldset disabled={step > 0}>
        <legend>Pay with</legend>
        <div className="nets">{COINS.map(([a, n], i) => <button key={n} aria-pressed={i === coin} onClick={() => setCoin(i)}><b>{a}</b>{n}</button>)}</div>
      </fieldset>
      <ol className="steps">{STEPS.map((s, i) => <li key={s} className={i < step || step === 3 ? 'ok' : i === step ? 'now' : ''} aria-current={i === step ? 'step' : undefined}><i>{i < step || step === 3 ? '✓' : i + 1}</i>{s}</li>)}</ol>
      <div className="log" aria-live="polite">
        {step === 0 && <p>Press pay and watch the same steps a real customer sees.</p>}
        {step === 1 && <p>Transfer found on {net}. Checking the amount and the receiver.</p>}
        {step === 2 && <><p>Waiting for the network to make it final.</p><div className="bar"><i style={{ width: `${(conf / need) * 100}%` }} /></div></>}
        {step === 3 && <><p><strong>Paid.</strong> The money is in the merchant&apos;s own wallet, and their shop gets this message:</p><pre>{`{ "event": "payment.confirmed",\n  "order": "A1042",\n  "amount": "250.00", "asset": "${asset}" }`}</pre></>}
      </div>
      <button className="dm-b" disabled={step === 1 || step === 2} onClick={() => (step === 3 ? reset() : setStep(1))}>{step === 0 ? 'Pay 250.00 ' + asset : step === 3 ? 'Start again' : 'Checking the chain…'}</button>
      <small>Simulation. No wallet opens and nothing is charged.</small>
    </div>
  );
}
