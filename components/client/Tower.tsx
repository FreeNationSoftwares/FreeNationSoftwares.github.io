'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Bake, Box, Cyl, geo, mat, outBack, seg } from '../world/kit';
import { Studio, Guard, GL, Loop, useQuality } from '../world/base';

/* the project as a building: one floor for each step */
const C = ['#ffc53a', '#ff5a8a', '#2fd48a', '#46b8ff', '#ff8b35', '#b79bff'];
const slab = (w: number, h: number, d: number) => geo(`sl${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d));
function Floor({ i, s }: { i: number; s: 0 | 1 | 2 }) {
  const r = useRef<THREE.Group>(null!), t = useRef(0);
  useFrame((_, dt) => { t.current += Math.min(dt, 0.05); const k = seg(t.current, 0.3 + i * 0.16, 0.8 + i * 0.16); r.current.visible = k > 0; r.current.position.y = i * 0.62 + (1 - outBack(k)) * 2.2; });
  const c = C[i % C.length], win = mat('#fff3c4', { e: 0.6 });
  return (
    <group ref={r} visible={false}>
      {s === 2 && <Bake k={`fl${c}`}><Box a={[1.9, 0.52, 1.5]} rd={0.06} m={mat(c)} position-y={0.29} /><Box a={[2.02, 0.1, 1.62]} rd={0.04} m={mat('#ffffff')} position-y={0.57} />{[-0.6, -0.2, 0.2, 0.6].map((x) => <mesh key={x} geometry={slab(0.24, 0.26, 0.04)} material={win} position={[x, 0.29, 0.75]} />)}{[-0.4, 0, 0.4].map((z) => <mesh key={z} geometry={slab(0.04, 0.26, 0.24)} material={win} position={[0.95, 0.29, z]} />)}</Bake>}
      {s === 1 && <Bake k="flw">{[-0.9, 0, 0.9].map((x) => [-0.7, 0.7].map((z) => <Cyl key={`${x}${z}`} a={[0.035, 0.035, 0.6]} n={8} m={mat('#ffd12e')} position={[x, 0.3, z]} />))}{[0.3, 0.6].map((y) => <group key={y} position-y={y}><mesh geometry={slab(1.86, 0.05, 0.05)} material={mat('#ffd12e')} position-z={0.7} /><mesh geometry={slab(1.86, 0.05, 0.05)} material={mat('#ffd12e')} position-z={-0.7} /><mesh geometry={slab(0.05, 0.05, 1.4)} material={mat('#ffd12e')} position-x={0.9} /><mesh geometry={slab(0.05, 0.05, 1.4)} material={mat('#ffd12e')} position-x={-0.9} /></group>)}<Box a={[1.2, 0.3, 1.5]} rd={0.05} m={mat('#e9e5ff')} position={[-0.3, 0.16, 0]} /></Bake>}
      {s === 0 && <mesh geometry={slab(1.86, 0.54, 1.46)} material={mat('#ffffff', { o: 0.13 })} position-y={0.3} />}
    </group>
  );
}
function Crane({ y }: { y: number }) {
  const arm = useRef<THREE.Group>(null!), m = mat('#ff6a4d');
  useFrame(({ clock }) => { arm.current.rotation.y = 0.9 + Math.sin(clock.elapsedTime * 0.5) * 0.6; });
  return <group position={[1.55, 0, -0.75]}><mesh geometry={slab(0.14, 1, 0.14)} material={m} scale-y={y + 1.1} position-y={(y + 1.1) / 2} castShadow /><group ref={arm} position-y={y + 1.1}><mesh geometry={slab(0.12, 0.12, 2.6)} material={m} position-z={0.8} castShadow /><mesh geometry={slab(0.3, 0.26, 0.4)} material={mat('#3b3f55')} position-z={-0.45} /><mesh geometry={slab(0.02, 0.6, 0.02)} material={mat('#ffffff')} position={[0, -0.3, 1.7]} /><Box a={[0.4, 0.24, 0.3]} rd={0.04} m={mat('#ffd12e')} position={[0, -0.7, 1.7]} /></group></group>;
}
function Rig({ n, children }: { n: number; children: React.ReactNode }) {
  const r = useRef<THREE.Group>(null!), { viewport: v } = useThree(), h = n * 0.62 + 1.6, s = Math.min((v.height * 0.8) / (h + 0.9), v.width / 4.8);
  useFrame(({ clock, pointer }) => { r.current.rotation.y = -0.55 + Math.sin(clock.elapsedTime * 0.3) * 0.25 + pointer.x * 0.2; });
  return <group scale={s} position-y={(-h / 2 + 0.45) * s} rotation-x={0.16}><group ref={r}>{children}</group></group>;
}
export default function Tower({ steps, onReady, onLost }: { steps: (0 | 1 | 2)[]; onReady: () => void; onLost: () => void }) {
  const list = useMemo(() => steps.slice(0, 14), [steps]), done = list.filter((x) => x === 2).length, q = useQuality(), [run, setRun] = useState(true), box = useRef<HTMLDivElement>(null);
  useEffect(() => { const io = new IntersectionObserver(([e]) => setRun(e.isIntersecting)); io.observe(box.current!); return () => io.disconnect(); }, []);
  return (
    <div ref={box} style={{ position: 'absolute', inset: 0 }}><Canvas shadows={q.kind} frameloop="never" dpr={q.dpr} gl={GL} camera={{ position: [0, 0, 12], fov: 30, near: 1, far: 40 }}>
      <Loop run={run} q={q} onReady={onReady} /><Guard onLost={onLost} /><Studio shadows={q.shadows} />
      <Rig n={list.length}><Box a={[4.2, 0.24, 3.2]} rd={0.1} m={mat('#7fd89b', { r: 0.8 })} position-y={-0.14} />{list.map((s, i) => <Floor key={i} i={i} s={s} />)}{done < list.length && <Crane y={(done + 1) * 0.62} />}</Rig>
    </Canvas></div>
  );
}
