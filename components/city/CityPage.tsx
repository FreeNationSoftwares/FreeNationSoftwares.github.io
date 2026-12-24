'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { worlds } from '@/lib/worlds';
import { projects, statusText } from '@/lib/projects';
import { stories } from '@/lib/stories';
import { use3d } from '@/lib/use3d';
import Safe from '../Safe';
import { Nav } from '../Home';
import type { Game } from './City';

const City = dynamic(() => import('./City'), { ssr: false });
const get = (id: string) => projects.find((p) => p.id === id)!, KEY = 'fn-city';

export default function CityPage() {
  const { on, ready, off, fail, lost, done } = use3d(), g = useRef<Game>({ stick: { x: 0, z: 0 }, path: [], x: 0, z: 9.5, a: Math.PI, v: 0, at: -1 }), pad = useRef<HTMLDivElement>(null), knob = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState<string[]>([]), [at, setAt] = useState(-1), [moved, setMoved] = useState(false), [party, setParty] = useState(false), [touch, setTouch] = useState(true), lib = useRef<typeof import('./City') | null>(null);
  useEffect(() => { document.documentElement.style.background = '#a9dcff'; setTouch(!matchMedia('(pointer: fine)').matches); import('./City').then((m) => { lib.current = m; }).catch(() => {}); try { const s = JSON.parse(localStorage.getItem(KEY) ?? '[]'); if (Array.isArray(s)) setSeen(s.filter((x) => worlds.some((w) => w.id === x))); } catch { /* private mode */ } }, []);
  const onAt = useCallback((i: number) => {
    setAt(i); if (i < 0) return;
    setSeen((s) => { const id = worlds[i].id; if (s.includes(id)) return s; const n = [...s, id]; try { localStorage.setItem(KEY, JSON.stringify(n)); } catch { /* fine */ } if (n.length === worlds.length) setParty(true); return n; });
  }, []);
  const go = useCallback((i: number) => { setMoved(true); lib.current?.drive(g.current, i); }, []);
  const next = () => { const from = at < 0 ? -1 : at, order = worlds.map((_, k) => (from + 1 + k) % worlds.length); go(order.find((k) => !seen.includes(worlds[k].id)) ?? order[0]); };

  useEffect(() => {
    const down = new Set<string>(), M: Record<string, [number, number]> = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };
    const set = () => { let x = 0, z = 0; down.forEach((k) => { x += M[k][0]; z += M[k][1]; }); const l = Math.hypot(x, z) || 1; g.current.stick = { x: x / l, z: z / l }; };
    const d = (e: KeyboardEvent) => { if (!M[e.code] || e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); down.add(e.code); set(); setMoved(true); }, u = (e: KeyboardEvent) => { if (down.delete(e.code)) set(); }, b = () => { down.clear(); set(); };
    addEventListener('keydown', d); addEventListener('keyup', u); addEventListener('blur', b); return () => { removeEventListener('keydown', d); removeEventListener('keyup', u); removeEventListener('blur', b); };
  }, []);
  // drag anywhere on the city: a stick appears under the finger
  useEffect(() => {
    const el = pad.current!; let id = -1, x0 = 0, y0 = 0;
    const st = (e: PointerEvent) => { if (id !== -1 || e.button) return; id = e.pointerId; x0 = e.clientX; y0 = e.clientY; };
    const mv = (e: PointerEvent) => { if (e.pointerId !== id) return; let dx = e.clientX - x0, dy = e.clientY - y0; const l = Math.hypot(dx, dy); if (l < 9) return; const k = Math.min(1, 56 / l); dx *= k; dy *= k; g.current.stick = { x: dx / 56, z: dy / 56 }; setMoved(true); const n = knob.current!; n.style.opacity = '1'; n.style.transform = `translate(${x0}px, ${y0}px)`; (n.firstElementChild as HTMLElement).style.transform = `translate(${dx}px, ${dy}px)`; };
    const up = (e: PointerEvent) => { if (e.pointerId !== id) return; id = -1; g.current.stick = { x: 0, z: 0 }; knob.current!.style.opacity = '0'; };
    el.addEventListener('pointerdown', st); addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up); return () => { el.removeEventListener('pointerdown', st); removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
  }, []);

  const w = at >= 0 ? worlds[at] : null, p = w && get(w.id);
  return (
    <div className="city" style={{ ['--bg' as any]: '#ffffff', ['--ink' as any]: '#150c3f' }}>
      <Nav bar="#a9dcff" />
      <main>
        <h1 className="sr">Project city</h1>
        <div ref={pad} className={`city-c ${ready ? 'in' : ''}`} aria-hidden="true">{on && <Safe onFail={fail}><City g={g} seen={seen} go={go} onAt={onAt} onReady={done} onLost={lost} /></Safe>}</div>
        <i ref={knob} className="stick" aria-hidden="true"><b /></i>
        {!ready && !off && <p className="city-l" role="status">Building the city…</p>}
        {ready && !moved && <p className="city-h">{touch ? 'Drag anywhere to drive.' : 'Drive with the arrow keys, or drag with the mouse.'} Tap a building to go there.</p>}
        {!off && <div className="city-b">
          <div className="city-p" aria-live="polite">{party ? <><b>You saw the whole city.</b><span>There is room for one more building. Yours?</span><div><a className="btn btn-p" href="/#contact">Start a project</a><button className="btn btn-g" onClick={() => setParty(false)}>Keep driving</button></div></>
            : p && w ? <><b>{p.name}</b><span>{p.kind}. {statusText[p.status]}.</span><div><a className="btn btn-p" href={`/work/${p.id}/`}>Open project</a>{stories.some((s) => s.id === p.id) && <a className="btn btn-g" href={`/stories/${p.id}/`}>Read its story</a>}<button className="btn btn-g" onClick={next}>Next stop</button></div></>
            : <><b>Every building is a project.</b><span>{seen.length ? `${seen.length} of ${worlds.length} visited.` : 'Drive around and collect all 12 stars.'}</span><div><button className="btn btn-p" disabled={!ready} onClick={next}>Drive me there</button></div></>}</div>
        </div>}
        {seen.length > 0 && !off && <p className="city-n" aria-label={`${seen.length} of ${worlds.length} visited`}>★ {seen.length}/{worlds.length}</p>}
        <nav className={off ? 'city-f wrap' : 'sr'} aria-label="All projects">{worlds.map((x) => <a key={x.id} href={`/work/${x.id}/`} style={off ? { background: x.bg, color: x.ink } : undefined}>{off && <img src={`/toys/${x.id}.webp`} width={900} height={760} alt="" loading="lazy" />}<b>{get(x.id).name}</b></a>)}</nav>
      </main>
    </div>
  );
}
