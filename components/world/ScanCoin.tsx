'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Coin, geo, label, mat, outBack, seg, soft } from './kit';
import { wedge } from './objects';

type S = { mode: 'idle' | 'busy' | 'bad' | 'mid' | 'good'; c: [string, string, string]; s: string };

function Half({ side, c, d, sign }: { side: 1 | -1; c: string; d: string; sign: string }) {
  const from = side === 1 ? -Math.PI / 2 : Math.PI / 2, face = useMemo(() => mat('#ffffff', { r: 0.3, m: 0.3, map: label(sign, 256, 256, 170, d, c) }), [sign, c, d]);
  return <group><mesh geometry={wedge(0.5, 0.1, from, Math.PI)} material={mat(c, { r: 0.28, m: 0.4 })} castShadow /><mesh geometry={geo(`hf${side}`, () => new THREE.CircleGeometry(0.42, 32, from, Math.PI))} material={face} rotation-x={-Math.PI / 2} position-y={0.146} /></group>;
}
function Scene({ mode, c, s }: S) {
  const g = useRef<THREE.Group>(null!), whole = useRef<THREE.Group>(null!), l = useRef<THREE.Group>(null!), r = useRef<THREE.Group>(null!), beam = useRef<THREE.Mesh>(null!), t0 = useRef(0), a = useRef(0), yaw = useRef(0);
  useEffect(() => { a.current = 0; }, [mode, s]);
  useFrame((st, dt) => {
    a.current += Math.min(dt, 0.05); const t = st.clock.elapsedTime, k = a.current, bad = mode === 'bad'; t0.current = t;
    yaw.current = mode === 'busy' ? yaw.current + dt * 6 : THREE.MathUtils.damp(yaw.current % (Math.PI * 2), 0, 5, dt);
    g.current.rotation.set(0.15 + st.pointer.y * -0.3, -0.35 + st.pointer.x * 0.6 + yaw.current, 0); g.current.position.y = Math.sin(t * 1.5) * 0.05; g.current.scale.setScalar(mode === 'idle' ? 0.6 + outBack(seg(k, 0, 0.5)) * 0.4 : 1);
    whole.current.visible = !bad; l.current.visible = r.current.visible = bad; const q = soft(seg(k, 0, 0.9)), w = Math.sin(k * 20) * Math.max(0, 0.5 - k) * 0.1;
    l.current.position.set(-0.24 * q + w, -0.05 * q, 0); l.current.rotation.set(Math.PI / 2, 0.32 * q, 0); r.current.position.set(0.24 * q + w, -0.22 * q, 0.1 * q); r.current.rotation.set(Math.PI / 2 + 0.25 * q, -0.45 * q, 0);
    beam.current.visible = mode === 'busy'; beam.current.position.y = Math.sin(t * 4.5) * 0.62;
  });
  return <><group ref={g}><group ref={whole} rotation-x={Math.PI / 2}><Coin s={1.1} sign={s} c={c[0]} d={c[2]} /></group><group ref={l} scale={1.1}><Half side={-1} c={c[0]} d={c[2]} sign={s} /></group><group ref={r} scale={1.1}><Half side={1} c={c[0]} d={c[2]} sign={s} /></group></group>
    <mesh ref={beam} geometry={geo('beam', () => new THREE.TorusGeometry(0.72, 0.014, 8, 60))} material={mat('#ffd23f', { e: 1.6 })} rotation-x={Math.PI / 2} /></>;
}
export default function ScanCoin(p: S) {
  const box = useRef<HTMLDivElement>(null), [on, setOn] = useState(false);
  useEffect(() => { const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { rootMargin: '100px' }); io.observe(box.current!); return () => io.disconnect(); }, []);
  return <div ref={box} style={{ position: 'absolute', inset: 0 }}><Canvas frameloop={on ? 'always' : 'never'} dpr={[1, 1.6]} camera={{ position: [0, 0, 4.6], fov: 30 }} gl={{ alpha: true, antialias: true, toneMapping: THREE.NeutralToneMapping }}><hemisphereLight args={['#ffffff', '#ffd98a', 3.4]} /><directionalLight position={[2, 4, 5]} intensity={3.4} /><Scene {...p} /></Canvas></div>;
}
