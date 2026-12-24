'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { EMAIL } from '@/lib/projects';
import { latest, open, readLink, Offline, SAMPLE, type Portal } from '@/lib/portal';
import { use3d } from '@/lib/use3d';
import Safe from '../Safe';
import { Nav } from '../Home';

const Tower = dynamic(() => import('./Tower'), { ssr: false });
const usd = (v: number) => `$${v.toLocaleString('en-US')}`;

export function PortalView({ p, sample }: { p: Portal; sample?: boolean }) {
  const { on, ready, off, fail, lost, done } = use3d(), n = p.steps.filter((s) => s.s === 2).length, now = p.steps.find((s) => s.s === 1), left = p.pays.filter((x) => !x.ok).reduce((s, x) => s + x.a, 0), st = useMemo(() => p.steps.map((s) => s.s), [p]);
  return (
    <div className="pt">
      <header className="pt-h">
        <div><p>{sample ? 'A sample client page' : `For ${p.client || 'you'}`}</p><h1>{p.name || 'Your project'}</h1>{p.note && <p className="pt-n">{p.note}</p>}
          {p.steps.length > 0 && <><div className="pt-b" role="img" aria-label={`${n} of ${p.steps.length} steps done`}><i style={{ width: `${(n / p.steps.length) * 100}%` }} /></div><p><b>{n} of {p.steps.length} steps done</b>{now && `. Now: ${now.t}`}{p.due && `. Ready by ${p.due}.`}</p></>}
        </div>
        {p.steps.length > 0 && !off && <div className={`pt-3 ${ready ? 'in' : ''}`} aria-hidden="true">{on && <Safe onFail={fail}><Tower steps={st} onReady={done} onLost={lost} /></Safe>}</div>}
      </header>
      {p.need.length > 0 && <section className="pt-w"><h2>What I need from you</h2><ul>{p.need.map((x) => <li key={x}>{x}</li>)}</ul><a className="btn btn-p" href={`mailto:${EMAIL}?subject=${encodeURIComponent(p.name)}`}>Send it by email</a></section>}
      <div className="pt-g">
        {p.steps.length > 0 && <section><h2>Steps</h2><ol className="pt-s">{p.steps.map((s, i) => <li key={i} className={`s${s.s}`}><i aria-hidden="true">{s.s === 2 ? '✓' : ''}</i><span>{s.t}<em>{s.s === 2 ? 'Done' : s.s === 1 ? 'In progress' : 'Next'}</em></span></li>)}</ol></section>}
        <section>
          {p.news.length > 0 && <><h2>Updates</h2><ul className="pt-u">{p.news.map((x, i) => <li key={i}><b>{x.d}</b><p>{x.t}</p></li>)}</ul></>}
          {p.files.length > 0 && <><h2>Files and links</h2><ul className="pt-f">{p.files.map((x, i) => <li key={i}>{x.u ? <a href={x.u} target="_blank" rel="noopener noreferrer">{x.t || x.u}</a> : x.t}</li>)}</ul></>}
          {p.pays.length > 0 && <><h2>Payments</h2><ul className="pt-p">{p.pays.map((x, i) => <li key={i}><span>{x.t}</span><b>{usd(x.a)}</b>{x.ok ? <em>Paid</em> : x.u ? <a className="btn btn-p" href={x.u} target="_blank" rel="noopener noreferrer">Pay</a> : <em className="no">Not paid yet</em>}</li>)}</ul><p className="pt-l">{left ? `Left to pay: ${usd(left)}` : 'Everything is paid. Thank you.'}</p></>}
        </section>
      </div>
      <footer className="pt-e"><p>{sample ? 'Every client gets a page like this, with a private link.' : 'Keep this link private. Anyone who has it can read this page.'}</p>{sample ? <a className="btn btn-p" href="/#contact">Start a project</a> : <a className="btn btn-g" href={`mailto:${EMAIL}?subject=${encodeURIComponent(p.name)}`}>Ask a question</a>}</footer>
    </div>
  );
}

export default function ClientPage() {
  const [s, setS] = useState<'home' | 'wait' | 'none' | 'bad' | 'net' | 'ok' | 'sample'>('home'), [p, setP] = useState<Portal | null>(null), [q, setQ] = useState(''), [err, setErr] = useState('');
  const load = useCallback(async () => {
    const h = location.hash.slice(1); if (!h) { setS('home'); return; } if (h === 'sample') { setP(SAMPLE); setS('sample'); scrollTo(0, 0); return; }
    const l = readLink(h); if (!l) { setS('bad'); return; }
    setS('wait'); let f: Awaited<ReturnType<typeof latest>>; try { f = await latest(l.id); } catch (e) { setS(e instanceof Offline ? 'net' : 'bad'); return; }
    if (!f) { setS('none'); return; } try { setP(await open(f.text, l)); setS('ok'); } catch { setS('bad'); }
  }, []);
  useEffect(() => { document.documentElement.style.background = '#5b41f5'; load(); addEventListener('hashchange', load); return () => removeEventListener('hashchange', load); }, [load]);
  const M = { none: ['This page is not ready yet.', 'A new page takes about two minutes to appear. Try again in a moment.'], bad: ['This link does not work.', 'It may have been cut off when it was copied. Open the full link from the message, or ask me for it again.'], net: ['The page could not load.', 'Check your internet connection and try again.'] } as const;
  return (
    <div className="case tool" style={{ ['--bg' as any]: '#5b41f5', ['--ink' as any]: '#ffffff' }}>
      <Nav bar="#5b41f5" />
      <main className="wrap">
        {(s === 'ok' || s === 'sample') && p ? <PortalView p={p} sample={s === 'sample'} /> : s === 'home' ? <>
          <header className="tool-h"><div><h1>Watch your project being built.</h1><p>Every client gets a private page with progress, files and payments. There is no account and no password. Your link is the key.</p><div className="acts"><a className="btn btn-p" href="#sample">See a sample page</a><a className="btn btn-g" href="/#contact">Start a project</a></div></div></header>
          <form className="dm pt-o" onSubmit={(e) => { e.preventDefault(); const l = readLink(q); if (l) location.hash = `${l.id}.${l.key}`; else setErr('That is not a full client link. It ends with a long code.'); }}><label htmlFor="cl">Already a client? Paste your link.</label><div className="tk-r"><input id="cl" value={q} onChange={(e) => { setQ(e.target.value); setErr(''); }} placeholder="https://…/client/#…" autoComplete="off" spellCheck={false} /><button className="dm-b" disabled={!q.trim()}>Open</button></div>{err && <p role="alert" className="tk-x">{err}</p>}</form>
        </> : s === 'wait' ? <p className="pt-m" role="status">Opening your page…</p> : <div className="pt-m" role="alert"><h1>{M[s as keyof typeof M][0]}</h1><p>{M[s as keyof typeof M][1]}</p><div className="acts"><button className="btn btn-p" onClick={load}>Try again</button><a className="btn btn-g" href={`mailto:${EMAIL}`}>Email me</a></div></div>}
      </main>
    </div>
  );
}
