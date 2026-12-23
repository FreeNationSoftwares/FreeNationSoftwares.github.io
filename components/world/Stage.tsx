'use client';

import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, PerformanceMonitor } from '@react-three/drei';
import * as THREE from 'three';
import { worlds } from '@/lib/worlds';
import { WORLDS } from './worlds';
import Pile from './Pile';
import type { Act } from './kit';

/* one studio light set-up for the whole site */
function Studio({ shadows }: { shadows: boolean }) {
  return (
    <>
      <hemisphereLight args={['#ffffff', '#8f86b8', 0.75]} />
      <directionalLight position={[3.4, 6.5, 5.2]} intensity={2.3} castShadow={shadows} shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} shadow-normalBias={0.03} shadow-radius={5}><orthographicCamera attach="shadow-camera" args={[-4.4, 4.4, 4.4, -4.4, 0.5, 18]} /></directionalLight>
      <directionalLight position={[-5, 2.5, -2]} intensity={0.9} />
      <Environment resolution={128} frames={1}>
        <color attach="background" args={['#7d7a90']} />
        <Lightformer form="rect" intensity={3.4} position={[0, 5, 1]} rotation-x={Math.PI / 2} scale={[8, 5, 1]} />
        <Lightformer form="rect" intensity={2.2} position={[-6, 1.5, 2]} rotation-y={Math.PI / 2} scale={[5, 4, 1]} />
        <Lightformer form="rect" intensity={1.8} position={[6, 1, 3]} rotation-y={-Math.PI / 2} scale={[3, 5, 1]} />
      </Environment>
    </>
  );
}

/* where a world sits for this window: beside the text on wide screens, above it on phones */
function usePlace() {
  const { size } = useThree();
  return useMemo(() => { const a = size.width / size.height, H = 2 * 12 * Math.tan((15 * Math.PI) / 180), W = H * a; return a > 1.05 ? { x: W * 0.2, y: -0.1, s: Math.min(1.26, (W * 0.5) / 4.3), wide: true } : { x: 0, y: H * 0.15, s: Math.min(1.1, (W * 1.0) / 4.45), wide: false }; }, [size]);
}

export type Drive = { p: number; on: boolean; acts: Act[]; seen: number };

function World({ i, drive, place }: { i: number; drive: React.RefObject<Drive>; place: ReturnType<typeof usePlace> }) {
  const { C, s, y, ry, rx } = WORLDS[worlds[i].id], g = useRef<THREE.Group>(null!), body = useRef<THREE.Group>(null!), act = useRef<Act>(drive.current.acts[i]);
  const [near, setNear] = useState(false);
  useFrame((st) => {
    const d = i + 1 - drive.current.p, vis = Math.abs(d) < 0.98;
    if (Math.abs(d) < 1.6 !== near) setNear(Math.abs(d) < 1.6);
    g.current.visible = vis; if (!vis) return;
    // worlds ride on a big wheel: they come up from below, turn to face you, and roll away over the top
    const R = 9.5, a = d * 0.64, side = place.wide ? (i % 2 ? -1 : 1) : 1;
    g.current.position.set(place.x * side * (1 - Math.abs(d) * 0.35), place.y - Math.sin(a) * R, (Math.cos(a) - 1) * R); g.current.rotation.x = a * 0.75; g.current.scale.setScalar(place.s);
    body.current.rotation.y = ry + d * 1.7 + st.pointer.x * 0.32; body.current.rotation.x = rx - st.pointer.y * 0.1;
  });
  return <group ref={g} visible={false}><group ref={body} position-y={y * s} scale={s}>{near && <C act={act} />}</group></group>;
}

function Wheel({ drive, shadows, onAct }: { drive: React.RefObject<Drive>; shadows: boolean; onAct: (i: number) => void }) {
  const place = usePlace(), { scene, size } = useThree(), pile = useRef<THREE.Group>(null!), live = useRef(true), again = useRef(false), drop = useRef(0);
  const cols = useMemo(() => ['#5b41f5', ...worlds.map((w) => w.bg), '#5b41f5'].map((c) => new THREE.Color(c)), []);
  const bg = useMemo(() => { const c = cols[0].clone(); scene.background = c; return c; }, [scene, cols]);
  const [count, sc] = size.width < 760 ? [18, 0.72] : [34, 1.16];
  useFrame((_, dt) => {
    const D = drive.current, p = D.p, end = worlds.length + 1; D.acts.forEach((a) => { a.t += Math.min(dt, 0.06); });
    const k = Math.min(cols.length - 1.001, Math.max(0, p)), i = Math.floor(k), f = k - i, e = Math.min(1, Math.max(0, (f - 0.3) / 0.4)); bg.lerpColors(cols[i], cols[i + 1], e * e * (3 - 2 * e));
    const late = p > end - 0.5; live.current = p < 0.8 || late; pile.current.visible = p < 0.95 || late; pile.current.position.y = late ? 0 : p * 6.5; pile.current.rotation.x = late ? 0 : -p * 0.5; if (late !== again.current) { again.current = late; if (late) drop.current++; }
    // arriving somewhere plays its trick once
    const n = Math.round(p); if (n !== D.seen && Math.abs(p - n) < 0.16) { D.seen = n; if (n > 0 && n <= worlds.length && D.acts[n - 1].t > 90) onAct(n - 1); }
  });
  return <><Studio shadows={shadows} /><group ref={pile}><group scale={sc}><Pile live={live} count={count} scale={sc} drop={drop} /></group></group>{worlds.map((w, i) => <World key={w.id} i={i} drive={drive} place={place} />)}</>;
}

/* `flat` colours: neutral tone mapping keeps the brand colours true */
const GL = { antialias: true, powerPreference: 'high-performance' as const, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 1 };
const startDpr = () => Math.min(devicePixelRatio || 1, innerWidth < 760 ? 1.6 : 1.75);

export default function Stage({ drive, onAct, onReady }: { drive: React.RefObject<Drive>; onAct: (i: number) => void; onReady: () => void }) {
  const [dpr, setDpr] = useState(startDpr), [shadows, setShadows] = useState(true), [run, setRun] = useState(true);
  useEffect(() => { const h = setInterval(() => setRun(drive.current.on && !document.hidden), 200); return () => clearInterval(h); }, [drive]);
  // sharpness goes down first, then the shadows
  return (
    <Canvas shadows={shadows ? 'soft' : false} frameloop={run ? 'always' : 'never'} dpr={dpr} gl={GL} camera={{ position: [0, 0, 12], fov: 30, near: 1, far: 60 }} eventSource={document.documentElement} eventPrefix="client" onCreated={() => requestAnimationFrame(onReady)}>
      <PerformanceMonitor bounds={() => [38, 200]} flipflops={6} onDecline={() => { if (dpr > 1.05) setDpr(Math.max(1, dpr - 0.35)); else if (shadows) setShadows(false); else if (dpr > 0.7) setDpr(0.7); }} />
      <Suspense fallback={null}><Wheel drive={drive} shadows={shadows} onAct={onAct} /></Suspense>
    </Canvas>
  );
}

/* a single world for the project pages: turn it by dragging */
function Turntable({ id, act }: { id: string; act: React.RefObject<Act> }) {
  const place = usePlace(), { C, s, y, ry, rx } = WORLDS[id], g = useRef<THREE.Group>(null!), { gl, scene } = useThree(), turn = useRef({ y: 0, v: 0, down: false, x: 0 });
  useMemo(() => { scene.background = new THREE.Color(worlds.find((w) => w.id === id)!.bg); }, [scene, id]);
  useEffect(() => {
    const e = gl.domElement, T = turn.current; e.style.touchAction = 'pan-y'; e.style.cursor = 'grab';
    const d = (v: PointerEvent) => { T.down = true; T.x = v.clientX; e.setPointerCapture(v.pointerId); e.style.cursor = 'grabbing'; }, m = (v: PointerEvent) => { if (!T.down) return; T.v = (v.clientX - T.x) * 0.009; T.y += T.v; T.x = v.clientX; }, u = () => { T.down = false; e.style.cursor = 'grab'; };
    e.addEventListener('pointerdown', d); e.addEventListener('pointermove', m); e.addEventListener('pointerup', u); e.addEventListener('pointercancel', u); return () => { e.removeEventListener('pointerdown', d); e.removeEventListener('pointermove', m); e.removeEventListener('pointerup', u); e.removeEventListener('pointercancel', u); };
  }, [gl]);
  useFrame((st, dt) => { act.current.t += Math.min(dt, 0.06); const T = turn.current; if (!T.down) { T.v *= 0.94; T.y += T.v; } g.current.rotation.set(rx, ry + T.y + Math.sin(st.clock.elapsedTime * 0.3) * 0.12, 0); });
  return <group position={[place.wide ? place.x : 0, place.wide ? -0.05 : 0, 0]} scale={place.wide ? place.s * 1.06 : Math.min(1.1, place.s * 1.05)}><group ref={g} position-y={y * s} scale={s}><C act={act} /></group></group>;
}
export function Solo({ id, act, onReady }: { id: string; act: React.RefObject<Act>; onReady: () => void }) {
  const [dpr, setDpr] = useState(startDpr), [shadows, setShadows] = useState(true), [run, setRun] = useState(true), box = useRef<HTMLDivElement>(null);
  useEffect(() => { const io = new IntersectionObserver(([e]) => setRun(e.isIntersecting)); io.observe(box.current!); return () => io.disconnect(); }, []);
  return <div ref={box} className="solo"><Canvas shadows={shadows ? 'soft' : false} frameloop={run ? 'always' : 'never'} dpr={dpr} gl={GL} camera={{ position: [0, 0, 12], fov: 30, near: 1, far: 60 }} onCreated={() => requestAnimationFrame(onReady)}><PerformanceMonitor bounds={() => [38, 200]} flipflops={6} onDecline={() => { if (dpr > 1.05) setDpr(1); else setShadows(false); }} /><Studio shadows={shadows} /><Turntable id={id} act={act} /></Canvas></div>;
}
