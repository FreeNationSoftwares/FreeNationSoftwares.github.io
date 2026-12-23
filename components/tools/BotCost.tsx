'use client';

import { useState } from 'react';
import { TYPES, FEATS, estimate } from '@/lib/quote';

/* same price list as the quote form, in the words of someone who wants a bot */
const DO: [string, string, string][] = [
  ['Payments', 'Take payments', 'Telegram Stars or crypto, with paid plans'],
  ['Admin panel', 'An admin side', 'See users, ban, and message everyone'],
  ['AI features', 'AI replies or rewriting', 'Answers questions, translates or rewrites'],
  ['User accounts', 'Remember each user', 'Profiles, balances, referrals'],
  ['Multi-language', 'More than one language', 'The bot speaks the language of the user'],
];
const cost = (f: string) => FEATS.find((x) => x[0] === f)![1];

export default function BotCost() {
  const [on, setOn] = useState<string[]>(['Payments']), [mini, setMini] = useState(false), [fast, setFast] = useState(false);
  const type = mini ? 2 : 1, r = estimate(type, on, fast), base = TYPES[1][1], tog = (f: string) => setOn((x) => (x.includes(f) ? x.filter((y) => y !== f) : [...x, f]));
  return (
    <div className="dm tx2 bc">
      <div className="tx2-l">
        <h2>What should it do?</h2>
        <p>Menus, buttons, automatic posts and setup on a server are always included.</p>
        {DO.map(([f, a, b]) => <label key={f} className="tg"><input type="checkbox" checked={on.includes(f)} onChange={() => tog(f)} /><i /><span><b>{a}</b>{b}</span><em>+${cost(f)}</em></label>)}
        <label className="tg"><input type="checkbox" checked={mini} onChange={() => setMini(!mini)} /><i /><span><b>Real screens inside Telegram</b>A Mini App with lists, charts and forms</span><em>+${TYPES[2][1] - base}</em></label>
        <label className="tg"><input type="checkbox" checked={fast} onChange={() => setFast(!fast)} /><i /><span><b>I need it fast</b>Your bot goes to the front of the queue</span><em>+35%</em></label>
      </div>
      <div className="tx2-r">
        <span>To build it</span>
        <strong role="status">${r.lo.toLocaleString('en-US')} to ${r.hi.toLocaleString('en-US')}</strong>
        <p>About {r.wk} to {r.wk + 1} weeks. The price is fixed before the work starts.</p>
        <dl>
          <div><dt>The bot</dt><dd>${base}</dd></div>
          {mini && <div><dt>Mini App</dt><dd>${TYPES[2][1] - base}</dd></div>}
          {DO.filter(([f]) => on.includes(f)).map(([f, a]) => <div key={f}><dt>{a}</dt><dd>${cost(f)}</dd></div>)}
          {fast && <div><dt>Fast</dt><dd>+35%</dd></div>}
        </dl>
        <a className="btn btn-a" href={`/?type=${type}&f=${encodeURIComponent(on.join(','))}#quote`}>Send this to me</a>
      </div>
      <small>These are my own starting prices, not a market average. After launch you also pay for a small server, usually a few dollars a month, and for AI use if the bot has it.</small>
    </div>
  );
}
