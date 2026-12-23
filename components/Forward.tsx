'use client';

import { useMemo, useRef, useState } from 'react';

/* AutoForward's clean-up rules, on text the visitor types. Same patterns as the bot. */
const URL_RE = /(https?:\/\/\S+|www\.\S+|t\.me\/\S+|\b[a-z0-9][a-z0-9-]*\.(?:com|in|net|org|io|me|xyz|site|online|club|live|app|co|info|link|top|pro|shop|store|tv|fun|gg|to|uk|us)\b(?:\/\S*)?)/gi;
const MENTION_RE = /@[A-Za-z0-9_]{4,32}/g;
const RULES = [['links', 'Remove links'], ['names', 'Remove @mentions'], ['swap', 'Swap “World News” for “Your Channel”'], ['foot', 'Add my own footer']] as const;
type On = Record<(typeof RULES)[number][0], boolean>;
const FIRST = 'Big update from World News: the new bridge opens on Friday.\nFull story: worldnews.com/bridge\nFollow @worldnews_daily';

function clean(s: string, on: On) {
  let t = s;
  if (on.swap) t = t.replace(/world news/gi, 'Your Channel');
  if (on.links) t = t.replace(URL_RE, '');
  if (on.names) t = t.replace(MENTION_RE, '');
  // a line that only introduced a link or a name goes with it
  if (on.links || on.names) t = t.split('\n').filter((l, i, a) => !(/^[^.!?]{0,24}(:|follow|join|via|by)\s*$/i.test(l.trim()) && s.split('\n')[i] !== l && a.length > 1)).join('\n');
  t = t.replace(/[ \t]{2,}/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
  return on.foot && t ? `${t}\n\nMore every day on Your Channel` : t;
}

export default function Forward() {
  const [text, setText] = useState(FIRST);
  const [on, setOn] = useState<On>({ links: true, names: true, swap: true, foot: false });
  const [sent, setSent] = useState<{ id: number; raw: string }[]>([{ id: 0, raw: FIRST }]);
  const id = useRef(1);
  const list = useMemo(() => sent.map((m) => ({ id: m.id, out: clean(m.raw, on) })), [sent, on]);
  const send = () => { const raw = text.trim(); if (!raw) return; setSent((l) => [...l.slice(-1), { id: id.current++, raw }]); };
  return (
    <div className="dm dm-f">
      <form onSubmit={(e) => { e.preventDefault(); send(); }}>
        <label htmlFor="fw">Post something in the source channel</label>
        <textarea id="fw" value={text} maxLength={400} rows={6} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) send(); }} />
        <button className="dm-b" disabled={!text.trim()}>Post it</button>
      </form>
      <fieldset>
        <legend>What the bot does on the way</legend>
        {RULES.map(([k, l]) => (
          <label key={k} className="tg"><input type="checkbox" role="switch" checked={on[k]} onChange={() => setOn({ ...on, [k]: !on[k] })} /><i aria-hidden="true" /><span>{l}</span></label>
        ))}
      </fieldset>
      <div className="ch">
        <p>What your channel gets</p>
        <div className="ch-l" aria-live="polite">
          {list.map((m) => <div key={m.id} className="msg"><b>Your Channel</b>{m.out || <em>Skipped. Nothing was left after the clean-up.</em>}</div>)}
        </div>
      </div>
    </div>
  );
}
