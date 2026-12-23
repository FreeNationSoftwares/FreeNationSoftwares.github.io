'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { scoreCard, challenge } from '@/lib/scorecard';

/* LaserBlitz is an AR game: it puts drones into the room you are in. On the web the "room" is this page,
   so the drones fly over the real site, scorch it and shove its elements around. Nothing is changed for good:
   marks live on the canvas and the shoves are short additive animations. */

const ART = ['lb_gun', 'lb_drone', 'lb_ship', 'lb_blast', 'lb_flash'];
const SFX = ['lb_shot', 'lb_hit', 'lb_boom', 'lb_boss'];
const LASER = '#ff3cdc';
const SHIP_AT = 17, SHIP_HP = 14, LIMIT = 46;

type Foe = { ship: boolean; hp: number; t: number; life: number; x0: number; x1: number; y0: number; y1: number; ph: number; fire: number; x: number; y: number; w: number; vx: number; hit: number };
type Mark = { x: number; y: number; t: number; r: number };
type Boom = { x: number; y: number; t: number; r: number };
type Spark = { x: number; y: number; vx: number; vy: number; t: number; c: string };
type End = { won: boolean; score: number; downed: number; page: number };

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);

function Share({ end }: { end: End }) {
  const [file, setFile] = useState<File | null>(null), [url, setUrl] = useState(''), [note, setNote] = useState('');
  useEffect(() => {
    let dead = false, u = '';
    scoreCard(end).then((f) => { if (dead) return; u = URL.createObjectURL(f); setFile(f); setUrl(u); }).catch(() => {});
    return () => { dead = true; if (u) URL.revokeObjectURL(u); };
  }, [end]);
  const link = challenge(end.score), text = `I scored ${end.score.toLocaleString('en-US')} against the LaserBlitz drones. Beat me:`;
  const share = async () => {
    try {
      if (file && navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], text: `${text} ${link}` }); return; }
      if (navigator.share && matchMedia('(pointer: coarse)').matches) { await navigator.share({ text, url: link }); return; }
    } catch (e) { if ((e as Error).name === 'AbortError') return; }
    if (url && file) { const a = document.createElement('a'); a.href = url; a.download = file.name; a.click(); }
    try { await navigator.clipboard.writeText(`${text} ${link}`); setNote('Picture saved and challenge link copied.'); } catch { setNote(link); }
  };
  return (
    <div className="shr">
      {url ? <img src={url} width={1080} height={1350} alt={`Score card: ${end.score} points`} /> : <span className="shr-w" />}
      <button className="btn btn-p" onClick={share}>Share my score</button>
      <p role="status">{note}</p>
    </div>
  );
}

export default function Invasion({ onClose, beat = 0 }: { onClose: () => void; beat?: number }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const hud = useRef<{ score: HTMLElement | null; page: HTMLElement | null; ship: HTMLElement | null }>({ score: null, page: null, ship: null });
  const close = useRef<HTMLButtonElement>(null);
  const [sound, setSound] = useState(false);
  const loud = useRef(false);
  loud.current = sound;
  const [end, setEnd] = useState<End | null>(null);
  const [round, setRound] = useState(0);
  const again = useRef<HTMLButtonElement>(null), [calmed, setCalmed] = useState(false);
  // someone still firing when the game ends must not hit a button by accident
  useEffect(() => { if (!end) { setCalmed(false); return; } const h = setTimeout(() => { setCalmed(true); again.current?.focus({ preventScroll: true }); }, 900); return () => clearTimeout(h); }, [end]);
  const exit = useRef(onClose);
  exit.current = onClose;

  // the page stays where the visitor left it
  useEffect(() => {
    const y = window.scrollY, was = document.activeElement as HTMLElement | null;
    close.current?.focus({ preventScroll: true });
    return () => { window.scrollTo({ top: y, behavior: 'instant' }); was?.focus?.({ preventScroll: true }); };
  }, []);

  useEffect(() => {
    const c = cv.current!, el = box.current!, g = c.getContext('2d')!;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W = 0, H = 0, raf = 0, dead = false, over = false;
    const fit = () => { const d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; c.width = W * d; c.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); };
    fit();
    const im: Record<string, HTMLImageElement> = {};
    const au: Record<string, HTMLAudioElement> = {};
    SFX.forEach((n) => { au[n] = new Audio(`/play/${n}.mp3`); au[n].preload = 'auto'; });
    const play = (n: string, v = 0.5) => { if (!loud.current) return; const a = au[n].cloneNode() as HTMLAudioElement; a.volume = v; a.play().catch(() => {}); };

    let t = 0, last = 0, spawn = 0.3, score = 0, downed = 0, page = 100, kick = 0, muzzle = 0, shake = 0, shipDone = false, shipIn = false, glide = 0, endIn = 0;
    let foes: Foe[] = [], marks: Mark[] = [], booms: Boom[] = [], sparks: Spark[] = [];
    let bolt: { x: number; y: number; t: number } | null = null;
    let rays: { x0: number; y0: number; x1: number; y1: number; t: number }[] = [];
    const aim = { x: W / 2, y: H * 0.42 }, eye = { x: W / 2, y: H * 0.42 };

    const text = () => {
      if (hud.current.score) hud.current.score.textContent = String(score);
      if (hud.current.page) hud.current.page.textContent = `${page}%`;
      const s = foes.find((f) => f.ship);
      if (hud.current.ship) { hud.current.ship.style.opacity = s ? '1' : '0'; hud.current.ship.style.setProperty('--hp', String(s ? s.hp / SHIP_HP : 0)); }
    };

    // shove whatever part of the real page is under this point
    const shove = (x: number, y: number, k: number) => {
      if (calm) return;
      const at = document.elementsFromPoint(x, y).find((e) => !el.contains(e) && e.matches('.ph, .wide, .btn, .dm, .log, .nets button, h1, h2, h3, p, dt, dd, summary, .opt, .logo')) as HTMLElement | undefined;
      if (!at) return;
      const r = at.getBoundingClientRect(), dx = Math.sign(r.left + r.width / 2 - x || 1) * k, a = (k / Math.max(120, r.width)) * 40;
      at.animate([{ transform: 'none' }, { transform: `translate(${dx}px, ${k * 0.7}px) rotate(${a}deg)`, offset: 0.18 }, { transform: `translate(${-dx * 0.4}px, ${-k * 0.3}px) rotate(${-a * 0.4}deg)`, offset: 0.5 }, { transform: 'none' }], { duration: 480, easing: 'ease-out', composite: 'add' });
    };
    const mark = (x: number, y: number, r: number) => { marks.push({ x, y: y + scrollY, t: 0, r }); if (marks.length > 60) marks.shift(); };
    const burst = (x: number, y: number, n: number, col: string) => { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), v = rnd(60, 380); sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, t: rnd(0, 0.2), c: col }); } };

    const unit = () => (W < 700 ? W * 0.36 : Math.min(250, W * 0.17));
    const add = (ship: boolean) => {
      const left = Math.random() < 0.5;
      foes.push(ship
        ? { ship, hp: SHIP_HP, t: 0, life: 99, x0: W / 2, x1: W / 2, y0: -160, y1: H * 0.27, ph: 0, fire: 2.2, x: W / 2, y: -160, w: 0, vx: 0, hit: 0 }
        : { ship, hp: 1, t: 0, life: rnd(4.6, 6), x0: left ? -90 : W + 90, x1: left ? rnd(W * 0.35, W * 0.92) : rnd(W * 0.08, W * 0.65), y0: rnd(H * 0.1, H * 0.35), y1: rnd(H * 0.2, H * 0.56), ph: rnd(0, 6), fire: rnd(1.7, 2.8), x: -999, y: 0, w: 0, vx: left ? 1 : -1, hit: 0 });
      if (ship) { play('lb_boss', 0.6); shake = 0.5; }
    };

    const gunBox = () => { const w = W < 700 ? W * 0.82 : Math.min(620, W * 0.44), h = (w * 526) / 860; return { w, h, x: W - w + 26 + (eye.x / W - 0.5) * 46 + kick * 10, y: H - h + 40 + (eye.y / H - 0.5) * 34 + kick * 24 }; };

    const shoot = (x: number, y: number) => {
      if (over) return;
      aim.x = x; aim.y = y; kick = 1; muzzle = 1; bolt = { x, y, t: 0 }; play('lb_shot', 0.35);
      const pad = matchMedia('(pointer: coarse)').matches ? 26 : 10;
      const f = [...foes].sort((a, b) => b.w - a.w).find((e) => Math.abs(x - e.x) < e.w * 0.46 + pad && Math.abs(y - e.y) < e.w * (e.ship ? 0.27 : 0.2) + pad);
      if (!f) { mark(x, y, rnd(12, 18)); burst(x, y, 7, '#ffc46b'); shove(x, y, 7); return; }
      f.hp--; f.hit = 1; burst(x, y, 12, LASER);
      if (f.hp > 0) { play('lb_hit', 0.5); score += 20; text(); return; }
      foes = foes.filter((e) => e !== f);
      booms.push({ x: f.x, y: f.y, t: 0, r: f.w * (f.ship ? 1.5 : 1.25) });
      burst(f.x, f.y, f.ship ? 80 : 26, '#ffb35a'); play('lb_boom', f.ship ? 0.9 : 0.5);
      shake = f.ship ? 1 : 0.35; shove(f.x, f.y, f.ship ? 26 : 13);
      if (f.ship) { shipDone = true; score += 1000; foes.forEach((e, i) => booms.push({ x: e.x, y: e.y, t: -0.12 * (i + 1), r: e.w * 1.2 })); downed += foes.length; foes = []; endIn = 1.5; }
      else { score += 100; downed++; }
      text();
    };

    const frame = (now: number) => {
      if (dead) return;
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; t += dt;
      // the page drifts by, so the fight moves across the work
      if (!calm && !over) { glide += dt * 34; const n = Math.floor(glide); if (n) { glide -= n; window.scrollBy({ top: n, behavior: 'instant' }); } }
      if (!over && !shipDone) {
        spawn -= dt;
        const cap = W < 700 ? 4 : 6;
        if (spawn <= 0 && foes.length < cap) { add(false); spawn = shipIn ? 1.7 : Math.max(0.55, 1.25 - t * 0.04); }
        if (!shipIn && t > SHIP_AT) { shipIn = true; add(true); }
      }
      eye.x += (aim.x - eye.x) * Math.min(1, dt * 12); eye.y += (aim.y - eye.y) * Math.min(1, dt * 12);
      kick = Math.max(0, kick - dt * 7); muzzle = Math.max(0, muzzle - dt * 11); shake = Math.max(0, shake - dt * 1.6);

      for (const f of foes) {
        f.t += dt; f.hit = Math.max(0, f.hit - dt * 7); f.fire -= dt;
        const px = f.x;
        if (f.ship) {
          const k = ease(Math.min(1, f.t / 1.6));
          f.w = unit() * (W < 700 ? 1.9 : 2.1); f.x = W / 2 + Math.sin(f.t * 0.7) * W * 0.22 * k; f.y = f.y0 + (f.y1 - f.y0) * k + Math.sin(f.t * 1.7) * 14;
        } else {
          const k = f.t / f.life, near = ease(Math.min(1, k * 1.15)), away = Math.max(0, k - 0.86) / 0.14;
          f.w = unit() * (0.42 + near * 0.72);
          f.x = f.x0 + (f.x1 - f.x0) * ease(Math.min(1, k * 1.5)) + Math.sin(f.t * 1.5 + f.ph) * 34; f.y = f.y0 + (f.y1 - f.y0) * near + Math.cos(f.t * 2.1 + f.ph) * 16 - away * away * H * 0.8;
        }
        f.vx += ((f.x - px) / dt - f.vx) * Math.min(1, dt * 5);
        if (f.fire <= 0 && !over && (f.ship || f.t < f.life * 0.82)) {
          f.fire = f.ship ? 1.1 : rnd(1.6, 2.4);
          const x1 = Math.min(W - 20, Math.max(20, f.x + rnd(-W * 0.18, W * 0.18))), y1 = Math.min(H - 60, f.y + rnd(H * 0.16, H * 0.42));
          rays.push({ x0: f.x, y0: f.y + f.w * 0.1, x1, y1, t: 0 }); mark(x1, y1, f.ship ? 30 : 20); burst(x1, y1, 10, '#ff5a4a'); shove(x1, y1, f.ship ? 18 : 11);
          page = Math.max(0, page - (f.ship ? 5 : 3)); text();
        }
      }
      foes = foes.filter((f) => f.ship || f.t < f.life);
      if (!over && (page <= 0 || t > LIMIT)) endIn = endIn || 0.4;
      if (endIn > 0 && !over) { endIn -= dt; if (endIn <= 0) { over = true; foes = []; setEnd({ won: shipDone, score, downed, page }); } }

      // ---- draw
      g.clearRect(0, 0, W, H);
      g.save();
      if (shake > 0 && !calm) g.translate(Math.sin(now / 17) * shake * 9, Math.cos(now / 13) * shake * 7);
      for (const m of marks) {
        m.t += dt; const y = m.y - scrollY;
        if (y < -60 || y > H + 60) continue;
        const r = m.r, q = g.createRadialGradient(m.x, y, 0, m.x, y, r);
        q.addColorStop(0, 'rgba(4,3,8,.95)'); q.addColorStop(0.35, 'rgba(8,6,12,.8)'); q.addColorStop(1, 'rgba(8,6,12,0)');
        g.fillStyle = q; g.beginPath(); g.arc(m.x, y, r, 0, 7); g.fill();
        g.strokeStyle = 'rgba(255,132,72,.38)'; g.lineWidth = 1.5; g.beginPath(); g.arc(m.x, y, r * 0.52, 0, 7); g.stroke();
        if (m.t < 1.1) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - m.t / 1.1; g.fillStyle = '#ff7a2e'; g.beginPath(); g.arc(m.x, y, r * 0.3, 0, 7); g.fill(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
      }
      for (const f of [...foes].sort((a, b) => a.w - b.w)) {
        g.save(); g.translate(f.x, f.y);
        if (f.ship) { g.rotate(Math.sin(f.t * 0.7 + 1.57) * 0.07); const h = (f.w * 420) / 640; g.drawImage(im.lb_ship, -f.w / 2, -h / 2, f.w, h); if (f.hit > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = f.hit * 0.7; g.drawImage(im.lb_ship, -f.w / 2, -h / 2, f.w, h); } }
        else { const h = (f.w * 170) / 320, k = Math.min(3, Math.floor(Math.abs(f.vx) / 70)); g.rotate(Math.max(-0.25, Math.min(0.25, f.vx / 1400))); if (f.vx < 0) g.scale(-1, 1); g.drawImage(im.lb_drone, k * 320, 0, 320, 170, -f.w / 2, -h / 2, f.w, h); }
        g.restore();
      }
      g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
      for (const r of rays) { r.t += dt; const k = 1 - r.t / 0.22; if (k <= 0) continue; g.globalAlpha = k; for (const [w, col] of [[9, 'rgba(255,50,40,.35)'], [3, '#ff8a7a']] as const) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(r.x0, r.y0); g.lineTo(r.x1, r.y1); g.stroke(); } }
      rays = rays.filter((r) => r.t < 0.22);
      const b = gunBox(), mx = b.x + b.w * 0.262, my = b.y + b.h * 0.128;
      if (bolt) {
        bolt.t += dt; const k = bolt.t / 0.13;
        if (k < 1) { const p = (u: number): [number, number] => [mx + (bolt!.x - mx) * u, my + (bolt!.y - my) * u]; const a = p(Math.max(0, k * 1.3 - 0.45)), z = p(Math.min(1, k * 1.3 + 0.1)); g.globalAlpha = 1; for (const [w, col] of [[14, 'rgba(255,60,220,.35)'], [5, '#ffc9f5']] as const) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(...a); g.lineTo(...z); g.stroke(); } } else bolt = null;
      }
      for (const s of sparks) { s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 620 * dt; const k = 1 - s.t / 0.7; if (k <= 0) continue; g.globalAlpha = k; g.strokeStyle = s.c; g.lineWidth = 2; g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(s.x - s.vx * 0.03, s.y - s.vy * 0.03); g.stroke(); }
      sparks = sparks.filter((s) => s.t < 0.7);
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      for (const o of booms) { o.t += dt; if (o.t < 0) continue; const i = Math.floor(o.t * 22); if (i > 14) continue; g.drawImage(im.lb_blast, (i % 4) * 192, Math.floor(i / 4) * 192, 192, 192, o.x - o.r, o.y - o.r, o.r * 2, o.r * 2); }
      booms = booms.filter((o) => o.t < 0.7);
      if (!over) {
        g.save(); g.translate(b.x + b.w, b.y + b.h); g.rotate(kick * 0.035 + (eye.x / W - 0.5) * 0.05); g.translate(-b.x - b.w, -b.y - b.h);
        g.drawImage(im.lb_gun, b.x, b.y, b.w, b.h);
        if (muzzle > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = muzzle; const r = b.w * 0.34; g.drawImage(im.lb_flash, Math.floor(now / 16) % 3 * 192, 0, 192, 192, b.x + b.w * 0.262 - r / 2, b.y + b.h * 0.128 - r / 2, r, r); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
        g.restore();
        const on = foes.some((f) => Math.abs(aim.x - f.x) < f.w * 0.46 && Math.abs(aim.y - f.y) < f.w * 0.24), gap = 9 + kick * 9;
        g.strokeStyle = on ? '#ff4b4b' : LASER; g.lineWidth = 2.5; g.shadowColor = g.strokeStyle; g.shadowBlur = 10; g.beginPath();
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([x, y]) => { g.moveTo(aim.x + x * gap, aim.y + y * gap); g.lineTo(aim.x + x * (gap + 13), aim.y + y * (gap + 13)); });
        if (on) { g.moveTo(aim.x + 30, aim.y); g.arc(aim.x, aim.y, 30, 0, 7); }
        g.stroke(); g.shadowBlur = 0;
      }
      g.restore();
      raf = requestAnimationFrame(frame);
    };

    Promise.all(ART.map((n) => new Promise<void>((ok, no) => { const i = new Image(); i.onload = () => { im[n] = i; ok(); }; i.onerror = no; i.src = `/play/${n}.webp`; })))
      .then(() => { if (!dead) { text(); last = performance.now(); raf = requestAnimationFrame(frame); } }).catch(() => exit.current());

    const move = (e: PointerEvent) => { aim.x = e.clientX; aim.y = e.clientY; };
    const down = (e: PointerEvent) => { if ((e.target as HTMLElement) === c) { e.preventDefault(); shoot(e.clientX, e.clientY); } };
    const stop = (e: Event) => e.preventDefault();
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') exit.current();
      // keyboard players get their aim done for them
      if (e.key === ' ' && !over && !e.repeat && !(e.target as HTMLElement).closest?.('button, a')) { e.preventDefault(); const f = [...foes].sort((a, b) => b.w - a.w)[0]; if (f) shoot(f.x, f.y); }
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End'].includes(e.key)) e.preventDefault();
      if (e.key === 'Tab') { const l = [...el.querySelectorAll<HTMLElement>('button, a')], i = l.indexOf(document.activeElement as HTMLElement); e.preventDefault(); l[(i + (e.shiftKey ? -1 : 1) + l.length) % l.length]?.focus({ preventScroll: true }); }
    };
    el.addEventListener('pointermove', move); el.addEventListener('pointerdown', down);
    el.addEventListener('wheel', stop, { passive: false }); el.addEventListener('touchmove', stop, { passive: false });
    window.addEventListener('keydown', key); window.addEventListener('resize', fit);
    return () => { dead = true; cancelAnimationFrame(raf); el.removeEventListener('pointermove', move); el.removeEventListener('pointerdown', down); el.removeEventListener('wheel', stop); el.removeEventListener('touchmove', stop); window.removeEventListener('keydown', key); window.removeEventListener('resize', fit); };
  }, [round]);

  return createPortal(
    <div ref={box} className={`inv ${end ? 'done' : ''}`} role="dialog" aria-modal="true" aria-label="LaserBlitz drones on this page">
      <canvas ref={cv} />
      <div className="inv-h">
        <div><small>Score</small><b ref={(e) => { hud.current.score = e; }}>0</b></div>
        <div><small>Page left</small><b ref={(e) => { hud.current.page = e; }}>100%</b></div>
        <i ref={(e) => { hud.current.ship = e; }} className="inv-s" aria-hidden="true" />
        <button onClick={(e) => { setSound(!sound); e.currentTarget.blur(); }} aria-pressed={sound}>Sound {sound ? 'on' : 'off'}</button>
        <button ref={close} onClick={onClose}>Stop</button>
      </div>
      {end && (
        <div className="inv-e" role="status" inert={!calmed}>
          <Share end={end} />
          <section>
          <h2>{beat > 0 && end.score > beat ? 'Challenge beaten.' : end.won ? 'You saved the page.' : end.page <= 0 ? 'The page is toast.' : 'The ship got away.'}</h2>
          <p>{end.score.toLocaleString('en-US')} points, {end.downed} {end.downed === 1 ? 'drone' : 'drones'} down, {end.page}% of the page still standing.{beat > 0 && (end.score > beat ? ` You passed ${beat.toLocaleString('en-US')}.` : ` ${(beat - end.score + 10).toLocaleString('en-US')} more would have won the challenge.`)}</p>
          <div>
            <button className="btn btn-p" ref={again} onClick={() => { setEnd(null); setRound((r) => r + 1); }}>Play again</button>
            <a className="btn btn-g" href="/work/laserblitz/">See the real game</a>
            <button className="btn btn-g" onClick={onClose}>Back to the page</button>
          </div>
          </section>
        </div>
      )}
    </div>,
    document.body,
  );
}
