'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useDragControls } from 'framer-motion';
import { projects, statusLabel, type Project } from '@/lib/projects';
import { Phone } from './Screens';
import { Split } from './Chrome';
import { playSound } from '@/lib/hooks';

type Win = { id: string; z: number; x: number; y: number };

function Window({ p, w, onFocus, onClose, bounds, mobile }: {
  p: Project; w: Win; onFocus: () => void; onClose: () => void; bounds: React.RefObject<HTMLDivElement>; mobile: boolean;
}) {
  const controls = useDragControls();
  return (
    <motion.div
      className="win"
      style={mobile ? { zIndex: w.z } : { left: w.x, top: w.y, zIndex: w.z }}
      drag={!mobile}
      dragControls={controls}
      dragListener={false}
      dragMomentum={false}
      dragConstraints={bounds}
      dragElastic={0.05}
      onPointerDown={onFocus}
      initial={{ opacity: 0, scale: 0.85, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.18 } }}
      transition={{ type: 'spring', stiffness: 380, damping: 28 }}
    >
      <div className="win-bar" onPointerDown={(e) => controls.start(e)}>
        <div className="win-dots">
          <button aria-label="Close" onClick={onClose} onPointerDown={(e) => e.stopPropagation()} />
          <i /><i />
        </div>
        <span>{p.name.toLowerCase().replace(/\s/g, '-')}.app</span>
        <em className={`pill pill-${p.status}`}>{statusLabel[p.status]}</em>
      </div>
      <div className="win-body">
        <div className="win-phone" style={{ ['--ac' as any]: p.accent }}>
          <Phone id={p.id} scale={0.5} />
        </div>
        <div className="win-info">
          <small className="mono">{p.plat} · {p.year}</small>
          <h3>{p.name}</h3>
          <p className="win-kind">{p.kind}</p>
          <p>{p.desc}</p>
          {p.metric && (
            <div className="win-met">
              {p.metric.map((m) => (<div key={m.l}><b>{m.v}</b><span>{m.l}</span></div>))}
            </div>
          )}
          <div className="tags">{p.stack.map((s) => <span key={s}>{s}</span>)}</div>
          <div className="win-links">
            <a href={`/work/${p.id}/`}>Case study →</a>
            {p.links.map((l) => (<a key={l.href} href={l.href} target="_blank" rel="noopener">{l.label} ↗</a>))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function Desktop() {
  const desk = useRef<HTMLDivElement>(null!);
  const zTop = useRef(10);
  const [mobile, setMobile] = useState(false);
  const [wins, setWins] = useState<Win[]>([
    { id: 'unpass', z: 2, x: 230, y: 40 },
    { id: 'autoforward', z: 3, x: 620, y: 150 },
  ]);

  useEffect(() => {
    const m = () => setMobile(window.innerWidth < 860);
    m();
    window.addEventListener('resize', m);
    return () => window.removeEventListener('resize', m);
  }, []);

  const open = (id: string) => {
    playSound('open');
    zTop.current += 1;
    setWins((ws) => {
      if (ws.find((w) => w.id === id)) return ws.map((w) => (w.id === id ? { ...w, z: zTop.current } : w));
      const n = ws.length;
      const maxX = Math.max(20, (desk.current?.clientWidth ?? 1000) - 600);
      return [...ws, { id, z: zTop.current, x: Math.min(230 + n * 60, maxX), y: 30 + (n % 4) * 50 }];
    });
  };
  const focus = (id: string) => { zTop.current += 1; setWins((ws) => ws.map((w) => (w.id === id ? { ...w, z: zTop.current } : w))); };
  const close = (id: string) => playSound('close') ?? setWins((ws) => ws.filter((w) => w.id !== id));

  return (
    <section id="desktop" className="desk-sec">
      <div className="wrap">
        <div className="sec-head reveal">
          <p className="eyebrow">(02) — The Desktop</p>
          <h2 className="display wipe"><Split text="Open a " /><em><Split text="project." /></em></h2>
          <p className="lead">This is a tiny operating system. Click an icon, drag the windows around and poke at the apps.</p>
        </div>
      </div>
      <div className="desk" ref={desk}>
        <div className="desk-wall">FreeNation<em>OS</em></div>
        <div className="icons">
          {projects.map((p) => (
            <button key={p.id} className="dicon" onClick={() => open(p.id)}>
              <span style={{ background: p.accent }}>{p.icon}</span>
              <small>{p.name}</small>
            </button>
          ))}
        </div>
        <div className={mobile ? 'wins-m' : ''}>
          <AnimatePresence>
            {wins.map((w) => {
              const p = projects.find((x) => x.id === w.id)!;
              return <Window key={w.id} p={p} w={w} mobile={mobile} bounds={desk} onFocus={() => focus(w.id)} onClose={() => close(w.id)} />;
            })}
          </AnimatePresence>
        </div>
        <div className="dock">
          {projects.map((p) => (
            <button key={p.id} title={p.name} onClick={() => open(p.id)}>
              <span style={{ background: p.accent }}>{p.icon}</span>
              {wins.find((w) => w.id === p.id) && <i />}
            </button>
          ))}
          <div className="dock-sep" />
          <a href="#quote" title="Quote.app"><span style={{ background: '#ff4f1f' }}>💸</span></a>
          <a href="#contact" title="Mail"><span style={{ background: '#121212' }}>✉️</span></a>
        </div>
      </div>
    </section>
  );
}
