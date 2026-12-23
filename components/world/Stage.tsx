'use client';

import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, PerformanceMonitor } from '@react-three/drei';
import * as THREE from 'three';
import { worlds } from '@/lib/worlds';
import { WORLDS } from './worlds';
import Pile from './Pile';
import { Live, type Act } from './kit';

/* one studio light set-up for the whole site */
function Studio({ shadows }: { shadows: boolean }) {
  return (
    <>
      <hemisphereLight args={['#ffffff', '#8078b0', 0.55]} />
      <directionalLight position={[3.4, 6.5, 5.2]} intensity={2.65} castShadow={shadows} shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} shadow-normalBias={0.03} shadow-radius={5}><orthographicCamera attach="shadow-camera" args={[-4.4, 4.4, 4.4, -4.4, 0.5, 18]} /></directionalLight>
      <directionalLight position={[-5, 2.5, -2]} intensity={0.9} />
      <Environment resolution={128} frames={1}>
        <color attach="background" args={['#6f6c84']} />
        <Lightformer form="rect" intensity={3.4} position={[0, 5, 1]} rotation-x={Math.PI / 2} scale={[8, 5, 1]} />
        <Lightformer form="rect" intensity={2.2} position={[-6, 1.5, 2]} rotation-y={Math.PI / 2} scale={[5, 4, 1]} />
        <Lightformer form="rect" intensity={1.8} position={[6, 1, 3]} rotation-y={-Math.PI / 2} scale={[3, 5, 1]} />
      </Environment>
    </>
  );
}

/* where a world sits for this window: beside the text on wide screens, above it on phones */
function usePlace(centre = false) {
  const size = useThree((s) => s.size);
  return useMemo(() => {
    const a = size.width / size.height, H = 2 * 12 * Math.tan((15 * Math.PI) / 180), W = H * a, wide = a > 1.05 && !centre;
    // `top` is where the words start, in px. On a phone the world gets exactly the space between the menu and the words.
    const fit = (top: number) => {
      if (wide || !top) return wide ? { y: -0.1, s: Math.min(1.26, (W * 0.5) / 4.3) } : { y: H * 0.15, s: Math.min(1.1, W / 4.45) };
      const u = H / size.height, free = Math.max(120, top - 66) * u, s = Math.min(1.1, W / 4.45, free / 3.7), mid = H / 2 - 66 * u - free / 2;
      return { y: mid + 0.22 * s, s };
    };
    return { x: wide ? W * 0.2 : 0, wide, fit };
  }, [size, centre]);
}

/* p: which world is in front (eased). i/edge: raw scroll, the colour boundary in px from the top */
export type Drive = { tops: number[]; free: number; i: number; edge: number; p: number; on: boolean; acts: Act[]; seen: number };

function World({ i, drive, place, load, warm }: { i: number; drive: React.RefObject<Drive>; place: ReturnType<typeof usePlace>; load: boolean; warm: React.RefObject<THREE.Group | null> }) {
  const { C, s, y, ry, rx } = WORLDS[worlds[i].id], g = useRef<THREE.Group>(null!), body = useRef<THREE.Group>(null!), act = useRef<Act>(drive.current.acts[i]), live = useRef(false), age = useRef(0);
  const [near, setNear] = useState(false), up = load || near;
  useFrame((st) => {
    const d = i + 1 - drive.current.p, vis = Math.abs(d) < 0.98;
    if (!near && Math.abs(d) < 1.6) setNear(true);
    // right after loading, draw it once into a single pixel: that uploads everything before anyone scrolls here
    if (up && age.current < 4 && ++age.current === 4 && !vis) { g.current.visible = true; g.current.position.set(0, 0, 0); g.current.scale.setScalar(0.5); live.current = true; warm.current = g.current; return; }
    live.current = vis; g.current.visible = vis; if (!vis) return;
    // worlds ride on a big wheel: they come up from below, turn to face you, and roll away over the top
    const R = 9.5, a = d * 0.64, side = place.wide ? (i % 2 ? -1 : 1) : 1, t = st.clock.elapsedTime, F = place.fit(drive.current.tops[i + 1]);
    g.current.position.set(place.x * side * (1 - Math.abs(d) * 0.35), F.y - Math.sin(a) * R + Math.sin(t * 0.9 + i) * 0.045, (Math.cos(a) - 1) * R); g.current.rotation.x = a * 0.75; g.current.scale.setScalar(F.s);
    body.current.rotation.y = ry + d * 1.7 + st.pointer.x * 0.32 + Math.sin(t * 0.35 + i) * 0.07; body.current.rotation.x = rx - st.pointer.y * 0.1;
  });
  return <group ref={g} visible={false}><Live.Provider value={live}><group ref={body} position-y={y * s} scale={s}>{up && <C act={act} />}</group></Live.Provider></group>;
}

/* two flat colours with a soft arch between them, exactly where one section ends and the next begins */
function Sky({ drive, cols }: { drive: React.RefObject<Drive>; cols: THREE.Color[] }) {
  const m = useMemo(() => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { a: { value: cols[0] }, b: { value: cols[1] }, e: { value: 0 }, w: { value: 1 } },
    vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy * 2., 1., 1.); }',
    fragmentShader: 'uniform vec3 a, b; uniform float e, w; varying vec2 u; void main(){ float x = u.x * 2. - 1., k = sin(clamp(e, 0., 1.) * 3.1416) * .085 * (1. - x * x), l = e + k; gl_FragColor = vec4(mix(b, a, e <= 0. ? 1. : smoothstep(l - w, l + w, u.y)), 1.);\n#include <colorspace_fragment>\n}' }), [cols]);
  useFrame(({ size }) => { const D = drive.current, i = Math.min(cols.length - 2, D.i); m.uniforms.a.value = cols[i]; m.uniforms.b.value = cols[i + 1]; m.uniforms.e.value = Math.max(0, 1 - D.edge / size.height); m.uniforms.w.value = 0.8 / size.height; });
  return <mesh material={m} renderOrder={-1000} frustumCulled={false}><planeGeometry args={[1, 1]} /></mesh>;
}

function Wheel({ drive, shadows, onAct }: { drive: React.RefObject<Drive>; shadows: boolean; onAct: (i: number) => void }) {
  const place = usePlace(), { size } = useThree(), pile = useRef<THREE.Group>(null!), live = useRef(true), again = useRef(false), drop = useRef(0), warm = useRef<THREE.Group | null>(null), n = useRef(0);
  const cols = useMemo(() => ['#5b41f5', ...worlds.map((w) => w.bg), '#5b41f5'].map((c) => new THREE.Color(c)), []);
  // as many toys, as big as they can be without covering the words
  const [count, sc] = useMemo(() => { const H = 6.43, W = (H * size.width) / size.height, free = Math.max(0.12, Math.min(0.6, drive.current.free)) * H, s = Math.max(0.36, Math.min(1.16, 0.5 + W * 0.066, free * 0.43)); return [Math.round(Math.max(10, Math.min(size.width < 760 ? 20 : 34, (0.75 * free * W) / (0.62 * s * s)))), s]; }, [size, drive]);
  // load the other worlds one by one while the visitor is still looking at the pile
  const [ready, setReady] = useState(0);
  useEffect(() => { if (ready >= worlds.length) return; const h = setTimeout(() => setReady(ready + 1), ready ? 260 : 900); return () => clearTimeout(h); }, [ready]);
  useFrame(({ gl, scene, camera }, dt) => {
    const D = drive.current, p = D.p, end = worlds.length + 1; D.acts.forEach((a) => { a.t += Math.min(dt, 0.06); });
    const late = p > end - 0.5; live.current = p < 0.8 || late; pile.current.visible = p < 0.95 || late; pile.current.position.y = late ? 0 : p * 6.5; pile.current.rotation.x = late ? 0 : -p * 0.5; if (late !== again.current) { again.current = late; if (late) drop.current++; }
    // arriving somewhere plays its trick once
    const k = Math.round(p); if (k !== D.seen && Math.abs(p - k) < 0.16) { D.seen = k; if (k > 0 && k <= worlds.length && D.acts[k - 1].t > 90) onAct(k - 1); }
    // shadows at half rate look the same and cost half
    gl.shadowMap.autoUpdate = false; if (n.current++ % 2 === 0) gl.shadowMap.needsUpdate = true;
    if (warm.current) { const w = warm.current; warm.current = null; const v = pile.current.visible; pile.current.visible = false; gl.setScissorTest(true); gl.setScissor(0, 0, 1, 1); gl.shadowMap.needsUpdate = true; gl.render(scene, camera); gl.setScissorTest(false); gl.shadowMap.needsUpdate = true; pile.current.visible = v; w.visible = false; }
  });
  return <><Studio shadows={shadows} /><Sky drive={drive} cols={cols} /><group ref={pile}><group scale={sc}><Pile live={live} count={count} scale={sc} drop={drop} /></group></group>{worlds.map((w, i) => <World key={w.id} i={i} drive={drive} place={place} load={i < ready} warm={warm} />)}</>;
}

/* the browser may take the graphics context away (long time in the background, low memory) */
function Guard({ onLost }: { onLost: () => void }) {
  const gl = useThree((s) => s.gl);
  useEffect(() => { const e = gl.domElement; e.addEventListener('webglcontextlost', onLost); return () => e.removeEventListener('webglcontextlost', onLost); }, [gl, onLost]);
  return null;
}

/* `flat` colours: neutral tone mapping keeps the brand colours true */
const GL = { antialias: true, powerPreference: 'high-performance' as const, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 1 };
const startDpr = () => Math.min(devicePixelRatio || 1, innerWidth < 760 ? 1.6 : 1.75);

export default function Stage({ drive, onAct, onReady, onLost }: { drive: React.RefObject<Drive>; onAct: (i: number) => void; onReady: () => void; onLost: () => void }) {
  const [dpr, setDpr] = useState(startDpr), [shadows, setShadows] = useState(true), [run, setRun] = useState(true);
  useEffect(() => { const h = setInterval(() => setRun(drive.current.on && !document.hidden), 200); return () => clearInterval(h); }, [drive]);
  // sharpness goes down first, then the shadows
  return (
    <Canvas shadows={shadows ? 'soft' : false} frameloop={run ? 'always' : 'never'} dpr={dpr} gl={GL} camera={{ position: [0, 0, 12], fov: 30, near: 1, far: 60 }} eventSource={document.documentElement} eventPrefix="client" onCreated={() => requestAnimationFrame(onReady)}>
      <PerformanceMonitor bounds={() => [38, 200]} flipflops={6} onDecline={() => { if (dpr > 1.05) setDpr(Math.max(1, dpr - 0.35)); else if (shadows) setShadows(false); else if (dpr > 0.7) setDpr(0.7); }} />
      <Guard onLost={onLost} /><Suspense fallback={null}><Wheel drive={drive} shadows={shadows} onAct={onAct} /></Suspense>
    </Canvas>
  );
}

/* a single world for the project pages: turn it by dragging */
function Turntable({ id, act }: { id: string; act: React.RefObject<Act> }) {
  const place = usePlace(innerWidth / innerHeight <= 1.05 || innerWidth <= 800), { C, s, y, ry, rx } = WORLDS[id], g = useRef<THREE.Group>(null!), { gl, scene } = useThree(), turn = useRef({ y: 0, v: 0, down: false, x: 0 });
  useMemo(() => { scene.background = new THREE.Color(worlds.find((w) => w.id === id)!.bg); }, [scene, id]);
  useEffect(() => {
    const e = gl.domElement, T = turn.current; e.style.touchAction = 'pan-y'; e.style.cursor = 'grab';
    const d = (v: PointerEvent) => { T.down = true; T.x = v.clientX; e.setPointerCapture(v.pointerId); e.style.cursor = 'grabbing'; }, m = (v: PointerEvent) => { if (!T.down) return; T.v = (v.clientX - T.x) * 0.009; T.y += T.v; T.x = v.clientX; }, u = () => { T.down = false; e.style.cursor = 'grab'; };
    e.addEventListener('pointerdown', d); e.addEventListener('pointermove', m); e.addEventListener('pointerup', u); e.addEventListener('pointercancel', u); return () => { e.removeEventListener('pointerdown', d); e.removeEventListener('pointermove', m); e.removeEventListener('pointerup', u); e.removeEventListener('pointercancel', u); };
  }, [gl]);
  useFrame((st, dt) => { act.current.t += Math.min(dt, 0.06); const T = turn.current; if (!T.down) { T.v *= 0.94; T.y += T.v; } g.current.rotation.set(rx, ry + T.y + Math.sin(st.clock.elapsedTime * 0.3) * 0.12, 0); });
  const F = place.fit(0);
  return <group position={[place.x, place.wide ? -0.05 : 0, 0]} scale={place.wide ? F.s * 1.06 : Math.min(1.1, F.s * 1.05)}><group ref={g} position-y={y * s} scale={s}><C act={act} /></group></group>;
}
export function Solo({ id, act, onReady, onLost }: { id: string; act: React.RefObject<Act>; onReady: () => void; onLost: () => void }) {
  const [dpr, setDpr] = useState(startDpr), [shadows, setShadows] = useState(true), [run, setRun] = useState(true), box = useRef<HTMLDivElement>(null);
  useEffect(() => { const io = new IntersectionObserver(([e]) => setRun(e.isIntersecting)); io.observe(box.current!); return () => io.disconnect(); }, []);
  return <div ref={box} className="solo"><Canvas shadows={shadows ? 'soft' : false} frameloop={run ? 'always' : 'never'} dpr={dpr} gl={GL} camera={{ position: [0, 0, 12], fov: 30, near: 1, far: 60 }} onCreated={() => requestAnimationFrame(onReady)}><PerformanceMonitor bounds={() => [38, 200]} flipflops={6} onDecline={() => { if (dpr > 1.05) setDpr(1); else setShadows(false); }} /><Guard onLost={onLost} /><Studio shadows={shadows} /><Turntable id={id} act={act} /></Canvas></div>;
}
