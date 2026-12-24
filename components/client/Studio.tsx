'use client';

import { useEffect, useState } from 'react';
import { clean, latest, linkUrl, newLink, open, readLink, seal, REPO, type Link, type Portal } from '@/lib/portal';
import { copyText } from '@/lib/copy';
import { Nav } from '../Home';
import { PortalView } from './ClientPage';

/* the owner's side: edit a client page and publish it as a new encrypted file in the repository */
type Saved = Link & { name: string };
const KEY = 'fn-clients', EMPTY: Portal = { name: '', client: '', note: '', due: '', steps: [{ t: 'Plan and design', s: 1 }, { t: 'Build', s: 0 }, { t: 'Testing', s: 0 }, { t: 'Launch', s: 0 }], need: [], news: [], files: [], pays: [{ t: 'First half', a: 0, ok: false, u: '' }, { t: 'Second half, on delivery', a: 0, ok: false, u: '' }] };
const read = (): Saved[] => { try { const x = JSON.parse(localStorage.getItem(KEY) ?? '[]'); return Array.isArray(x) ? x.filter((y) => readLink(`${y?.id}.${y?.key}`)) : []; } catch { return []; } };
const today = () => new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

export default function Studio() {
  const [list, setList] = useState<Saved[]>([]), [l, setL] = useState<Link | null>(null), [p, setP] = useState<Portal>(EMPTY), [n, setN] = useState(1), [paste, setPaste] = useState(''), [msg, setMsg] = useState(''), [view, setView] = useState(false), [out, setOut] = useState(''), [sent, setSent] = useState(false);
  useEffect(() => { document.documentElement.style.background = '#5b41f5'; setList(read()); }, []);
  const keep = (x: Saved) => { const a = [x, ...read().filter((y) => y.id !== x.id)]; try { localStorage.setItem(KEY, JSON.stringify(a)); } catch { setMsg('This browser cannot remember clients. Copy the link and keep it safe.'); } setList(a); };
  const start = () => { setL(newLink()); setP(EMPTY); setN(1); setSent(false); setOut(''); setMsg(''); setView(false); };
  const edit = async (x: Link) => { setMsg('Opening…'); setOut(''); setSent(false); try { const f = await latest(x.id); if (f) { const q = await open(f.text, x); setP(q); setN(f.n + 1); keep({ ...x, name: q.name }); } else { setP(EMPTY); setN(1); } setL(x); setMsg(f ? '' : 'Nothing is published for this link yet.'); } catch { setMsg('That link could not be opened. Check it and your internet.'); } };
  const up = (q: Partial<Portal>) => { setP((o) => ({ ...o, ...q })); setOut(''); };
  const publish = async () => { if (!l) return; if (!p.name.trim()) { setMsg('Give the project a name first.'); return; } const t = await seal(clean(p), l); keep({ ...l, name: p.name }); if (sent) { setN(n + 1); setSent(false); } setOut(t); setMsg(''); };
  const file = l ? `${l.id}-${n}.json` : '', gh = `${REPO}/new/main/public/c?filename=${file}&value=${encodeURIComponent(out)}`;

  function Rows<T>({ k, blank, max = 60, children }: { k: 'steps' | 'need' | 'news' | 'files' | 'pays'; blank: T; max?: number; children: (x: T, set: (v: T) => void, i: number) => React.ReactNode }) {
    const a = p[k] as unknown as T[], put = (v: T[]) => up({ [k]: v } as any);
    return <><ul className="su-l">{a.map((x, i) => <li key={i}>{children(x, (v) => put(a.map((y, j) => (j === i ? v : y))), i)}<button aria-label={`Remove line ${i + 1}`} className="su-x" onClick={() => put(a.filter((_, j) => j !== i))}>×</button></li>)}</ul>{a.length < max && <button className="tx2-a" onClick={() => put(k === 'news' ? [blank, ...a] : [...a, blank])}>Add a line</button>}</>;
  }
  return (
    <div className="case tool" style={{ ['--bg' as any]: '#5b41f5', ['--ink' as any]: '#ffffff' }}>
      <Nav bar="#5b41f5" />
      <main className="wrap">
        <header className="tool-h"><div><a className="back" href="/client/">Client pages</a><h1>Client studio</h1><p>For the owner. Only someone who can write to the repository can publish.</p></div></header>
        {msg && <p className="tk-x su-m" role="status">{msg}</p>}
        {!l ? <div className="dm su">
          <button className="dm-b" onClick={start}>New client page</button>
          {list.length > 0 && <><h2>On this device</h2><ul className="su-c">{list.map((x) => <li key={x.id}><b>{x.name || 'No name yet'}</b><button onClick={() => edit(x)}>Edit</button><button onClick={() => copyText(linkUrl(x)).then((ok) => setMsg(ok ? `Link for ${x.name || 'this client'} copied.` : linkUrl(x)))}>Copy link</button></li>)}</ul></>}
          <form onSubmit={(e) => { e.preventDefault(); const x = readLink(paste); if (x) edit(x); else setMsg('That is not a full client link.'); }}><label htmlFor="su-p">Edit another page: paste its link</label><div className="tk-r"><input id="su-p" value={paste} onChange={(e) => setPaste(e.target.value)} autoComplete="off" spellCheck={false} /><button className="dm-b" disabled={!paste.trim()}>Open</button></div></form>
        </div> : view ? <><div className="acts"><button className="btn btn-p" onClick={() => setView(false)}>Back to editing</button></div><PortalView p={clean(p)} /></> : <div className="dm su">
          <div className="su-2"><label>Project<input value={p.name} maxLength={80} onChange={(e) => up({ name: e.target.value })} /></label><label>Client<input value={p.client} maxLength={80} onChange={(e) => up({ client: e.target.value })} /></label><label>Ready by<input value={p.due} maxLength={40} placeholder="14 January" onChange={(e) => up({ due: e.target.value })} /></label><label>One line on where it stands<input value={p.note} maxLength={400} onChange={(e) => up({ note: e.target.value })} /></label></div>
          <h2>Steps</h2>{Rows<Portal['steps'][0]>({ k: 'steps', blank: { t: '', s: 0 }, max: 14, children: (x, set, i) => <><input aria-label={`Step ${i + 1}`} value={x.t} onChange={(e) => set({ ...x, t: e.target.value })} /><select aria-label={`Step ${i + 1} state`} value={x.s} onChange={(e) => set({ ...x, s: +e.target.value as 0 | 1 | 2 })}><option value={0}>Next</option><option value={1}>In progress</option><option value={2}>Done</option></select></> })}
          <h2>Updates</h2>{Rows<Portal['news'][0]>({ k: 'news', blank: { d: today(), t: '' }, children: (x, set, i) => <><input aria-label={`Update ${i + 1} date`} className="su-s" value={x.d} onChange={(e) => set({ ...x, d: e.target.value })} /><input aria-label={`Update ${i + 1}`} value={x.t} onChange={(e) => set({ ...x, t: e.target.value })} /></> })}
          <h2>What you need from the client</h2>{Rows<string>({ k: 'need', blank: '', children: (x, set, i) => <input aria-label={`Need ${i + 1}`} value={x} onChange={(e) => set(e.target.value)} /> })}
          <h2>Files and links</h2>{Rows<Portal['files'][0]>({ k: 'files', blank: { t: '', u: '' }, children: (x, set, i) => <><input aria-label={`File ${i + 1} name`} placeholder="Name" value={x.t} onChange={(e) => set({ ...x, t: e.target.value })} /><input aria-label={`File ${i + 1} link`} placeholder="https://" inputMode="url" value={x.u} onChange={(e) => set({ ...x, u: e.target.value })} /></> })}
          <h2>Payments</h2>{Rows<Portal['pays'][0]>({ k: 'pays', blank: { t: '', a: 0, ok: false, u: '' }, children: (x, set, i) => <><input aria-label={`Payment ${i + 1}`} value={x.t} onChange={(e) => set({ ...x, t: e.target.value })} /><input aria-label={`Payment ${i + 1} in dollars`} className="su-s" inputMode="decimal" value={x.a || ''} placeholder="$" onChange={(e) => set({ ...x, a: Number(e.target.value.replace(/[^0-9.]/g, '')) || 0 })} /><input aria-label={`Payment ${i + 1} link`} placeholder="Payment link (https://)" inputMode="url" value={x.u} onChange={(e) => set({ ...x, u: e.target.value })} /><label className="su-k"><input type="checkbox" checked={x.ok} onChange={(e) => set({ ...x, ok: e.target.checked })} />Paid</label></> })}
          <div className="su-a"><button className="dm-b" onClick={publish}>Publish</button><button className="su-t" onClick={() => setView(true)}>Preview</button><button className="su-t" onClick={() => { setL(null); setMsg(''); }}>All clients</button></div>
          {out && <div className="su-o"><h2>Two taps left</h2><p>1. Open GitHub and press the green Commit button. The page is updated about two minutes later.</p>{gh.length < 7500 ? <a className="btn btn-a" href={gh} target="_blank" rel="noopener" onClick={() => setSent(true)}>Open GitHub</a> : <p>This page is too long for a link. Make a file called <b>{file}</b> in <b>public/c</b> and paste the text below.</p>}<button className="su-t" onClick={() => copyText(out).then((ok) => { if (ok) setSent(true); setMsg(ok ? `Text for ${file} copied.` : 'Copy did not work.'); })}>Copy the file text</button><p>2. Send the client this link. It stays the same after every update.</p><button className="su-t" onClick={() => copyText(linkUrl(l)).then((ok) => setMsg(ok ? 'Client link copied.' : linkUrl(l)))}>Copy client link</button></div>}
          <small>The page is encrypted before it leaves this device, but the file is public and stays in the history. Do not put passwords or bank details in it.</small>
        </div>}
      </main>
    </div>
  );
}
