'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/* A playable web port of Bouncer AI's pitch animation: same sprites, camera and timeline.
   The visitor swings; how close the tap is to the perfect moment decides the shot. */

type Kind = 'six' | 'four' | 'runs' | 'wicket';
const RUNS: Record<Kind, number> = { six: 6, four: 4, runs: 2, wicket: 0 };
const LABEL: Record<Kind, string> = { six: 'SIX', four: 'FOUR', runs: '2 runs', wicket: 'OUT' };
const NAMES = ['stand', 'pl_bat', 'pl_keeper', 'pl_loft', 'pl_release', 'pl_runup', 'pl_swing', 'pl_umpire', 'ev_four', 'ev_six', 'ev_wicket'];

const W = 390, H = 470;
const RUNUP = 900, RELEASE = 1120, FLIGHT = 860, HIT = RELEASE + FLIGHT, BEST = HIT - 90;
const LEN: Record<Kind, number> = { six: 1300, four: 1100, runs: 900, wicket: 990 };
const total = (k: Kind) => HIT + LEN[k] + 700;

const c01 = (v: number) => Math.min(1, Math.max(0, v));
const seg = (ms: number, from: number, len: number) => c01((ms - from) / len);
const out3 = (t: number) => 1 - Math.pow(1 - t, 3);
const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const sc = (z: number) => 1 / (1 + 0.95 * z);
const P = (x: number, z: number, h = 0): [number, number] => { const s = sc(z); return [195 + x * s, 520 * s - 28 - h * s]; };

const judge = (tap: number | null): Kind => {
  if (tap === null) return 'wicket';
  const d = Math.abs(tap - BEST);
  return d <= 50 ? 'six' : d <= 110 ? 'four' : d <= 230 ? 'runs' : 'wicket';
};

type Imgs = Record<string, HTMLImageElement>;
type Ball = { start: number; tap: number | null; kind: Kind | null };

function draw(c: CanvasRenderingContext2D, im: Imgs, ms: number, b: Ball | null, calm: boolean) {
  const k = b?.kind ?? null;
  c.save();
  if (!calm && (k === 'six' || k === 'wicket')) {
    const t = seg(ms, k === 'six' ? HIT + 900 : HIT + 90, 450);
    if (t > 0 && t < 1) c.translate(Math.sin(t * 40) * (1 - t) * 6, Math.cos(t * 33) * (1 - t) * 3.6);
  }
  // ground
  const rope = P(0, 2.6)[1];
  c.fillStyle = '#062117'; c.fillRect(-10, -20, W + 20, rope + 24);
  const sh = (im.stand.width * (rope + 6)) / W;
  c.drawImage(im.stand, 0, im.stand.height - sh, im.stand.width, sh, -8, 0, W + 16, rope + 6);
  c.fillStyle = '#2B7D2F'; c.fillRect(-10, rope - 2, W + 20, H);
  c.fillStyle = '#348D37';
  for (let s = 0; s < 9; s++) { const z = 2.6 - s * 0.36; const y = P(0, z)[1]; c.fillRect(-10, y, W + 20, P(0, z - 0.18)[1] - y); }
  const g = c.createLinearGradient(0, 120, 0, H); g.addColorStop(0, 'rgba(6,26,18,0)'); g.addColorStop(1, 'rgba(6,26,18,.6)');
  c.fillStyle = g; c.fillRect(-10, rope, W + 20, H);
  c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2 + (k === 'four' ? 5 * Math.sin(seg(ms, HIT + 700, 600) * Math.PI) : 0);
  c.beginPath(); c.moveTo(0, rope + 2); c.quadraticCurveTo(195, rope - 12, W, rope + 2); c.stroke();
  const soil = c.createLinearGradient(0, 220, 0, H); soil.addColorStop(0, '#E2C48C'); soil.addColorStop(1, '#B9945A');
  c.fillStyle = soil; c.beginPath(); [[-54, 1.12], [54, 1.12], [54, -0.4], [-54, -0.4]].forEach(([x, z]) => c.lineTo(...P(x, z))); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 1.6;
  [[1, 70], [0, 70], [1.06, 30]].forEach(([z, w]) => { c.beginPath(); c.moveTo(...P(-w, z)); c.lineTo(...P(w, z)); c.stroke(); });

  const sprite = (n: string, x: number, z: number, scale: number, h: number, flip = false) => {
    const i = im[n], w = (h * i.width) / i.height;
    c.save(); c.translate(...P(x, z)); c.scale(scale, scale);
    c.fillStyle = 'rgba(0,0,0,.33)'; c.beginPath(); c.ellipse(0, -h * 0.02, w * 0.4, h * 0.05, 0, 0, 7); c.fill();
    if (flip) c.scale(-1, 1);
    c.drawImage(i, -w / 2, -h, w, h); c.restore();
  };
  sprite('pl_keeper', -34, 1.3, sc(1.3) * 2.6, 40);
  // stumps
  const [bx, by] = P(0, 1), q = (sc(1) / 0.345) * 0.55, sth = 26 * q;
  const fly = k === 'wicket' ? out3(seg(ms, HIT + 90, 900)) : 0;
  c.fillStyle = '#F4EBD6';
  for (let i = 0; i < 3; i++) { c.save(); c.translate(bx + (i - 1) * 5 * q, by); c.rotate((((i - 1) * 24 + 12) * fly * Math.PI) / 180); c.fillRect(-1.1 * q, -sth, 2.2 * q, sth); c.restore(); }
  c.fillStyle = '#E0C48E';
  [-1, 1].forEach((d) => { c.save(); c.translate(bx + d * 2.5 * q + d * 22 * fly, by - sth - 34 * Math.sin(fly * Math.PI) + 18 * fly); c.rotate((d * 400 * fly * Math.PI) / 180); c.fillRect(-2.6 * q, -0.9 * q, 5.2 * q, 1.8 * q); c.restore(); });
  // batter follows the visitor's tap
  let bat = 'pl_bat';
  if (b?.tap != null) { const t = ms - b.tap; if (t > 0 && ms < total(k ?? 'runs') - 350) bat = t < 90 || k === 'wicket' || k === 'runs' ? 'pl_swing' : 'pl_loft'; }
  sprite(bat, 30, 0.985, sc(0.985) * 2.7, bat === 'pl_bat' ? 56 : 60, true);
  // ball
  if (b && ms >= RELEASE) {
    let pos: [number, number, number] | null = null;
    if (ms < HIT) {
      const t = seg(ms, RELEASE, FLIGHT), z = 0.02 + t * 0.94;
      pos = [40 - 36 * t, z, z < 0.7 ? 64 * (1 - ((z - 0.02) / 0.68) ** 2) : (() => { const u = (z - 0.7) / 0.26; return 34 * Math.sin((u * Math.PI) / 2) * (1 - 0.4 * u); })()];
    } else if (k) {
      const raw = seg(ms, HIT, LEN[k]), t = k === 'six' ? inOut(raw) : out3(raw);
      if (raw < 1) {
        if (k === 'six') pos = [8 - t * 260, 0.96 + t * 1.75, 380 * Math.sin(t * Math.PI * 0.92)];
        if (k === 'four') pos = [8 + t * 1100, 0.96 + t * 1.3, 6 * Math.abs(Math.sin(t * 9)) * (1 - t)];
        if (k === 'runs') pos = [8 - t * 260, 0.96 + t * 0.5, 0];
        if (k === 'wicket' && ms < HIT + 90) pos = [0, 0.96 + raw * 0.44, 20 - raw * 66];
      }
    }
    if (pos) {
      const [x, z, h] = pos, [px, py] = P(x, z, h), [gx, gy] = P(x, z), r = Math.max(1.6, 9 * sc(z));
      c.fillStyle = `rgba(0,0,0,${Math.max(0, 0.35 - h / 900)})`; c.beginPath(); c.ellipse(gx, gy, r, r * 0.4, 0, 0, 7); c.fill();
      c.fillStyle = '#D7263D'; c.beginPath(); c.arc(px, py, r, 0, 7); c.fill();
    }
  }
  sprite('pl_umpire', -112, 0.12, sc(0.12) * 1.2, 92);
  const bz = !b ? 0.1 : ms < RUNUP ? -0.1 + inOut(ms / RUNUP) * 0.16 : 0.08;
  sprite(b && ms >= RUNUP && ms < HIT + 400 ? 'pl_release' : 'pl_runup', 62, bz, sc(bz) * 1.3, 92, true);
  // confetti
  if (!calm && (k === 'six' || k === 'four')) {
    const t = (ms - (HIT + 500)) / 1000;
    if (t > 0 && t < 1.8) for (let i = 0; i < 60; i++) {
      const r1 = Math.abs(Math.sin(i * 12.9898) * 43758.5) % 1, r2 = Math.abs(Math.sin(i * 78.233) * 12543.7) % 1;
      c.save(); c.globalAlpha = Math.min(1, 1.8 - t); c.translate(195 + (r1 - 0.5) * 540 * t, 230 - (r2 * 600 + 240) * t + 575 * t * t); c.rotate((r1 - 0.5) * 20 * t);
      c.fillStyle = ['#F2C200', '#1F5FD1', '#fff', '#ff5a5f'][i % 4]; c.fillRect(-2.5, -4.5, 5, 9); c.restore();
    }
  }
  c.restore();
  // sticker
  if (k && k !== 'runs') {
    const t = seg(ms, HIT + (k === 'wicket' ? 250 : 500), 1300);
    if (t > 0 && t < 1) {
      const i = im[`ev_${k}`], s = calm ? 1 : t < 0.15 ? 0.4 + (t / 0.15) * 0.72 : t < 0.3 ? 1.12 - ((t - 0.15) / 0.15) * 0.12 : 1, w = 190 * s, h = (w * i.height) / i.width;
      c.globalAlpha = t > 0.85 ? (1 - t) / 0.15 : 1; c.drawImage(i, 195 - w / 2, 150 - h / 2, w, h); c.globalAlpha = 1;
    }
  }
}

export default function Cricket() {
  const cv = useRef<HTMLCanvasElement>(null);
  const imgs = useRef<Imgs | null>(null);
  const ball = useRef<Ball | null>(null);
  const raf = useRef(0);
  const [ready, setReady] = useState(false);
  const [over, setOver] = useState<Kind[]>([]);
  const [playing, setPlaying] = useState(false);
  const [sound, setSound] = useState(false);
  const soundRef = useRef(false);
  soundRef.current = sound;

  const paint = useCallback((ms: number) => {
    const c = cv.current, i = imgs.current;
    if (!c || !i) return;
    const x = c.getContext('2d')!;
    x.setTransform(c.width / W, 0, 0, c.width / W, 0, 0);
    draw(x, i, ms, ball.current, matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  useEffect(() => {
    const c = cv.current!;
    let dead = false;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      Promise.all(NAMES.map((n) => new Promise<[string, HTMLImageElement]>((ok, no) => { const im = new Image(); im.onload = () => ok([n, im]); im.onerror = no; im.src = `/play/${n}.webp`; })))
        .then((l) => { if (dead) return; imgs.current = Object.fromEntries(l); c.width = W * 2; c.height = H * 2; paint(0); setReady(true); })
        .catch(() => {});
    }, { rootMargin: '600px' });
    io.observe(c);
    return () => { dead = true; io.disconnect(); cancelAnimationFrame(raf.current); };
  }, [paint]);

  const sfx = (n: string) => { if (soundRef.current) new Audio(`/play/${n}.mp3`).play().catch(() => {}); };

  const bowl = useCallback((n: number) => {
    const b: Ball = { start: performance.now(), tap: null, kind: null };
    ball.current = b;
    const tick = (now: number) => {
      const ms = now - b.start;
      if (!b.kind && ms >= HIT) {
        b.kind = judge(b.tap);
        const k = b.kind;
        sfx(k === 'wicket' ? 'wicket' : 'bat');
        if (k === 'four' || k === 'six') sfx(k);
        setTimeout(() => setOver((o) => [...o, k]), k === 'wicket' ? 250 : 500);
      }
      paint(ms);
      if (b.kind && ms > total(b.kind)) {
        ball.current = null; paint(0);
        if (n < 5) bowl(n + 1); else setPlaying(false);
        return;
      }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  }, [paint]);

  const press = () => {
    if (!ready) return;
    if (!playing) { setOver([]); setPlaying(true); bowl(0); return; }
    const b = ball.current;
    if (!b || b.tap !== null) return;
    const ms = performance.now() - b.start;
    if (ms >= RELEASE && ms < HIT) b.tap = ms;
  };

  const runs = over.reduce((s, k) => s + RUNS[k], 0), wk = over.filter((k) => k === 'wicket').length;
  const done = !playing && over.length === 6;
  return (
    <div className="dm dm-c">
      <div className="dm-top"><b>{runs}/{wk}</b><span>{done ? 'Over complete' : over.length ? LABEL[over[over.length - 1]] : 'One over, six balls'}</span>
        <button className="snd" onClick={() => setSound(!sound)} aria-pressed={sound}>Sound {sound ? 'on' : 'off'}</button></div>
      <canvas ref={cv} width={W} height={H} onPointerDown={() => playing && press()} onClick={() => !playing && press()} role="img" aria-label="Cricket pitch from the Bouncer AI app" />
      <div className="balls" aria-hidden="true">{Array.from({ length: 6 }, (_, i) => <i key={i} className={over[i] ?? ''}>{over[i] ? (over[i] === 'wicket' ? 'W' : RUNS[over[i]]) : ''}</i>)}</div>
      <button className="dm-b" onPointerDown={(e) => { if (playing) { e.preventDefault(); press(); } }} onClick={(e) => { if (!playing) press(); else if (e.detail === 0) press(); }}>{playing ? 'Swing' : done ? `${runs} runs. Bat again` : 'Bat one over'}</button>
      <p className="sr" aria-live="polite">{over.length ? `${LABEL[over[over.length - 1]]}. Score ${runs} for ${wk}.` : ''}</p>
    </div>
  );
}
