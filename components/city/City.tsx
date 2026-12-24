'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, PerformanceMonitor } from '@react-three/drei';
import * as THREE from 'three';
import { worlds } from '@/lib/worlds';
import { projects } from '@/lib/projects';
import { Bake, Cyl, Box, geo, hash, mat, starGeo } from '../world/kit';
import { Guard, GL, startDpr } from '../world/base';
import { BUILD, Car, Sign, Slab } from './Buildings';

/* 4 by 3 blocks. Roads run on x = -20…20 and z = -15…15, every 10 units. */
const P = 10, PAD = 3.5, XR = [-20, -10, 0, 10, 20], ZR = [-15, -5, 5, 15];
export const spot = (i: number) => [((i % 4) - 1.5) * P, (Math.floor(i / 4) - 1) * P] as const;
const name = (id: string) => projects.find((p) => p.id === id)!.name;
const near = (v: number, l: number[]) => l.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a));

/* what the page and the scene share. stick: drag or keys, -1…1 */
export type Game = { stick: { x: number; z: number }; path: [number, number][]; x: number; z: number; a: number; v: number; at: number };
export const newGame = (): Game => ({ stick: { x: 0, z: 0 }, path: [], x: 0, z: 9.5, a: Math.PI, v: 0, at: -1 });
/* along the roads to the front door of block i */
export function drive(g: Game, i: number) {
  const [bx, bz] = spot(i), tz = bz + 5, onV = Math.abs(g.x - near(g.x, XR)) < 1.8, r: [number, number][] = [];
  if (Math.abs(g.z - tz) < 1.8) { g.path = [[bx, tz]]; return; }
  let xr = near(g.x, XR);
  if (!onV) { const c = XR.filter((x) => Math.abs(x - g.x) <= P); xr = c.reduce((a, b) => (Math.abs(b - bx) < Math.abs(a - bx) ? b : a)); r.push([xr, near(g.z, ZR)]); }
  r.push([xr, tz], [bx, tz]); g.path = r;
}

function Ground() {
  const road = mat('#4b4570', { r: 0.95 }), line = mat('#fff5cc', { r: 0.9 });
  const dash: React.ReactNode[] = [];
  XR.forEach((x) => { for (let z = -14; z <= 14; z += 2) if (!ZR.some((r) => Math.abs(r - z) < 2)) dash.push(<Slab key={`v${x}${z}`} a={[0.14, 0.02, 0.9]} m={line} position={[x, 0.012, z]} />); });
  ZR.forEach((z) => { for (let x = -19; x <= 19; x += 2) if (!XR.some((r) => Math.abs(r - x) < 2)) dash.push(<Slab key={`h${z}${x}`} a={[0.9, 0.02, 0.14]} m={line} position={[x, 0.012, z]} />); });
  const trees = useMemo(() => { const o: [number, number, number][] = []; for (let i = 0; i < 12; i++) { const [x, z] = spot(i); o.push([x - 3, z - 3, i], [x + 3, z - 3, i + 20], [x + (i % 2 ? 3 : -3), z + 1.6, i + 40]); } for (let i = 0; i < 44; i++) { const a = hash(i) * 2 - 1, side = i % 4; o.push(side < 2 ? [(side ? 1 : -1) * (23.6 + hash(i + 9) * 1.6), a * 17, i + 60] : [a * 23, (side === 2 ? 1 : -1) * (18.6 + hash(i + 9) * 1.6), i + 60]); } return o; }, []);
  return (
    <Bake k="ground">
      <Box a={[52, 1.2, 42]} rd={0.55} m={mat('#62c287', { r: 1 })} position-y={-0.68} /><Slab a={[43.6, 0.1, 33.6]} m={road} position-y={-0.05} />{dash}
      {worlds.map((w, i) => { const [x, z] = spot(i); return <group key={w.id} position={[x, 0, z]}><Box a={[PAD * 2, 0.24, PAD * 2]} rd={0.1} m={mat('#efeaff', { r: 0.8 })} position-y={0.02} /><Slab a={[PAD * 2 - 0.5, 0.04, PAD * 2 - 0.5]} m={mat(w.bg, { r: 0.75 })} position-y={0.14} /></group>; })}
      {trees.map(([x, z, k]) => { const s = 0.75 + hash(k) * 0.5; return <group key={k} position={[x, 0, z]}><Cyl a={[0.08 * s, 0.11 * s, 0.7 * s]} n={7} m={mat('#a8703f', { r: 0.9 })} position-y={0.35 * s} />{k % 3 ? <mesh geometry={geo('leaf', () => new THREE.IcosahedronGeometry(0.62, 1))} material={mat('#2fae66', { r: 0.9, flat: true })} position-y={1.05 * s} scale={s} /> : <mesh geometry={geo('fir', () => new THREE.ConeGeometry(0.6, 1.5, 9))} material={mat('#1f9458', { r: 0.9, flat: true })} position-y={1.2 * s} scale={s} />}</group>; })}
    </Bake>
  );
}

const LOOP = [[-20, -15], [20, -15], [20, 15], [-20, 15]], LEN = 140;
const on = (d: number, off: number) => { let q = ((d % LEN) + LEN) % LEN; for (let i = 0; i < 4; i++) { const a = LOOP[i], b = LOOP[(i + 1) % 4], l = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]); if (q < l) { const dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l; return [a[0] + dx * q - dz * off, a[1] + dz * q + dx * off, Math.atan2(dx, dz)]; } q -= l; } return [0, 0, 0]; };
function Traffic({ g }: { g: React.RefObject<Game> }) {
  const r = useRef<(THREE.Group | null)[]>([]), d = useRef([5, 32, 58, 86, 118]), C = ['#ff5a4d', '#ffc53a', '#2fd48a', '#46b8ff', '#ff86ab'];
  useFrame((_, dt) => d.current.forEach((v, i) => { const [ax, az] = on(v + 2.6, 0.85); if (Math.hypot(ax - g.current.x, az - g.current.z) > 1.9) d.current[i] = v + Math.min(dt, 0.05) * (3 + i * 0.35); const [x, z, a] = on(d.current[i], 0.85), o = r.current[i]!; o.position.set(x, 0, z); o.rotation.y = a; }));
  return <>{C.map((c, i) => <group key={c} ref={(e) => { r.current[i] = e; }}><Car c={c} /></group>)}</>;
}

function Block({ i, seen, go }: { i: number; seen: boolean; go: (i: number) => void }) {
  const w = worlds[i], C = BUILD[w.id], [x, z] = spot(i), pin = useRef<THREE.Mesh>(null!), body = useRef<THREE.Group>(null!), t = useRef(-0.25 - i * 0.05);
  useFrame(({ clock }, dt) => {
    if (t.current < 1) { t.current = Math.min(1, t.current + Math.min(dt, 0.05) * 1.8); const k = Math.max(0, t.current), e = 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2; body.current.scale.set(1, Math.max(0.001, e), 1); }
    pin.current.rotation.y = clock.elapsedTime * 2; pin.current.position.y = 1 + Math.sin(clock.elapsedTime * 2.4 + i) * 0.15;
  });
  return (
    <group position={[x, 0.16, z]} onClick={(e) => { if (e.delta < 8) { e.stopPropagation(); go(i); } }} onPointerOver={() => { document.body.style.cursor = 'pointer'; }} onPointerOut={() => { document.body.style.cursor = ''; }}>
      {/* the whole block answers a tap, not only the walls */}
      <mesh visible={false} geometry={geo('hit', () => new THREE.BoxGeometry(PAD * 2, 2.4, PAD * 2))} position-y={1.2} />
      <group ref={body} scale={[1, 0.001, 1]}><group position-z={-0.6} scale={0.95}><C /></group><Sign text={name(w.id)} bg={w.bg} ink={w.ink} /></group>
      <mesh ref={pin} geometry={starGeo(0.42, 0.2, 5, 0.12)} material={seen ? mat('#ffffff', { o: 0.35 }) : mat('#ffd12e', { r: 0.25, m: 0.3, e: 0.35 })} position={[0, 1, 5]} castShadow={!seen} />
    </group>
  );
}

function Player({ g, onAt, calm, shadows }: { shadows: boolean; g: React.RefObject<Game>; onAt: (i: number) => void; calm: boolean }) {
  const car = useRef<THREE.Group>(null!), tilt = useRef<THREE.Group>(null!), sun = useRef<THREE.DirectionalLight>(null!), look = useRef(new THREE.Vector3(0, 0, 2)), zoom = useRef(calm ? 1 : 2.1), { size, scene } = useThree();
  useEffect(() => { const s = sun.current; scene.add(s.target); return () => { scene.remove(s.target); }; }, [scene]);
  useFrame(({ camera }, raw) => {
    const dt = Math.min(raw, 0.05), G = g.current; let { x: ix, z: iz } = G.stick, want = Math.min(1, Math.hypot(ix, iz)) * 8.5;
    if (want > 0.6) G.path = []; else { want = 0; if (G.path.length) { const [tx, tz] = G.path[0], dx = tx - G.x, dz = tz - G.z, d = Math.hypot(dx, dz); if (d < 0.45) G.path.shift(); else { ix = dx; iz = dz; want = G.path.length === 1 ? Math.min(11, 1.5 + d * 2.6) : Math.min(11, 4 + d * 2); } } }
    let turn = 0;
    if (want > 0) { const a = Math.atan2(ix, iz); let q = a - G.a; q = Math.atan2(Math.sin(q), Math.cos(q)); turn = Math.max(-1, Math.min(1, q)); G.a += q * (1 - Math.exp(-dt * 9)); if (Math.abs(q) > 1) want *= 0.35; }
    G.v += (want - G.v) * (1 - Math.exp(-dt * (want > G.v ? 4 : 7))); if (!want && G.v < 0.05) G.v = 0;
    G.x += Math.sin(G.a) * G.v * dt; G.z += Math.cos(G.a) * G.v * dt;
    G.x = Math.max(-21.1, Math.min(21.1, G.x)); G.z = Math.max(-16.1, Math.min(16.1, G.z));
    // pushed back out of the blocks
    const cx = near(G.x, [-15, -5, 5, 15]), cz = near(G.z, [-10, 0, 10]), px = PAD + 0.62 - Math.abs(G.x - cx), pz = PAD + 0.62 - Math.abs(G.z - cz);
    if (px > 0 && pz > 0) { if (px < pz) G.x += Math.sign(G.x - cx) * px; else G.z += Math.sign(G.z - cz) * pz; }
    car.current.position.set(G.x, 0, G.z); car.current.rotation.y = G.a; tilt.current.rotation.z = turn * G.v * 0.018; tilt.current.position.y = G.v ? Math.abs(Math.sin(performance.now() / 70)) * 0.02 : 0;
    // the block whose front door is closest
    let at = -1, best = 4.2; worlds.forEach((_, i) => { const [x, z] = spot(i), d = Math.hypot(G.x - x, (G.z - z - 5) * 1.3); if (d < best) { best = d; at = i; } });
    if (at !== G.at && (at >= 0 || G.v > 1)) { G.at = at; onAt(at); }
    zoom.current += (1 - zoom.current) * (1 - Math.exp(-dt * 1.7));
    const tall = size.width < size.height, k = (tall ? 1.18 : 1) * zoom.current, L = look.current; L.lerp(new THREE.Vector3(G.x + Math.sin(G.a) * G.v * 0.22, 0, G.z + (tall ? 1.1 : -0.4) + Math.cos(G.a) * G.v * 0.16), 1 - Math.exp(-dt * 4.5));
    camera.position.set(L.x, 20.5 * k, L.z + 15 * k); camera.lookAt(L.x, 0.6, L.z);
    sun.current.position.set(L.x + 9, 20, L.z + 8); sun.current.target.position.set(L.x, 0, L.z - 2);
  });
  return (
    <>
      <directionalLight ref={sun} intensity={2.5} castShadow={shadows} shadow-mapSize={size.width < 760 ? [1024, 1024] : [2048, 2048]} shadow-bias={-0.0006} shadow-normalBias={0.05} shadow-radius={4}><orthographicCamera attach="shadow-camera" args={[-19, 19, 17, -17, 1, 52]} /></directionalLight>
      <group ref={car} scale={1.12}><group ref={tilt}><Car c="#ffd12e" top="#5b41f5" /></group></group>
    </>
  );
}

export default function City({ g, seen, go, onAt, onReady, onLost }: { g: React.RefObject<Game>; seen: string[]; go: (i: number) => void; onAt: (i: number) => void; onReady: () => void; onLost: () => void }) {
  const [dpr, setDpr] = useState(startDpr), [shadows, setShadows] = useState(true), [run, setRun] = useState(true), calm = useMemo(() => matchMedia('(prefers-reduced-motion: reduce)').matches, []);
  useEffect(() => { const f = () => setRun(!document.hidden); document.addEventListener('visibilitychange', f); return () => { document.removeEventListener('visibilitychange', f); document.body.style.cursor = ''; }; }, []);
  return (
    <Canvas shadows={shadows ? 'soft' : false} frameloop={run ? 'always' : 'never'} dpr={dpr} gl={GL} camera={{ fov: 30, near: 4, far: 130, position: [0, 43, 40] }} onCreated={() => requestAnimationFrame(onReady)}>
      <PerformanceMonitor bounds={() => [38, 200]} flipflops={6} onDecline={() => { if (dpr > 1.05) setDpr(Math.max(1, dpr - 0.35)); else if (shadows) setShadows(false); else if (dpr > 0.7) setDpr(0.7); }} />
      <Guard onLost={onLost} /><color attach="background" args={['#a9dcff']} /><fog attach="fog" args={['#a9dcff', 46, 92]} />
      <hemisphereLight args={['#ffffff', '#8f86b8', 0.5]} />
      <Environment resolution={64} frames={1}><color attach="background" args={['#8f93b0']} /><Lightformer form="rect" intensity={2.6} position={[0, 5, 1]} rotation-x={Math.PI / 2} scale={[8, 5, 1]} /></Environment>
      <Ground />{worlds.map((w, i) => <Block key={w.id} i={i} seen={seen.includes(w.id)} go={go} />)}<Traffic g={g} /><Player g={g} onAt={onAt} calm={calm} shadows={shadows} />
    </Canvas>
  );
}
