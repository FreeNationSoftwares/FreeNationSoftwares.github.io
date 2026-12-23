'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer, MeshTransmissionMaterial, PerformanceMonitor, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

/* Sillage's own "Oud Kesar" bottle (same shape, colours and label as the store), opened by the scroll.
   Every note in the perfume is a small solid thing that leaves the neck, circles the bottle and drifts away. */

const c01 = (v: number) => Math.min(1, Math.max(0, v));
const seg = (p: number, a: number, b: number) => c01((p - a) / (b - a));
const soft = (t: number) => t * t * (3 - 2 * t);
const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

function labelTexture() {
  const c = document.createElement('canvas'); c.width = 640; c.height = 320;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const paint = () => {
    const g = c.getContext('2d')!;
    g.globalAlpha = 1; g.fillStyle = '#F6F1E8'; g.fillRect(0, 0, 640, 320); g.strokeStyle = 'rgba(21,17,27,.25)'; g.lineWidth = 3; g.strokeRect(14, 14, 612, 292);
    g.fillStyle = '#15111B'; g.textAlign = 'center'; g.font = "500 92px 'Bodoni Moda Variable', Didot, serif"; g.fillText('Sillage', 320, 130);
    g.font = "600 34px 'Geist Variable', system-ui, sans-serif"; g.globalAlpha = 0.75; g.fillText('Oud Kesar', 320, 190); g.font = "600 24px 'Geist Variable', system-ui, sans-serif"; g.globalAlpha = 0.5; g.fillText('EAU DE PARFUM', 320, 250);
    tex.needsUpdate = true;
  };
  paint(); document.fonts?.load("500 92px 'Bodoni Moda Variable'").then(paint).catch(() => {});
  return tex;
}
function glowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d')!, q = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.4, 'rgba(255,255,255,.38)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

/* ---- the notes */
function petal() {
  // a cupped petal: narrow at the stem, broad and slightly notched at the tip, edges rolled back
  const g = new THREE.PlaneGeometry(2, 1, 16, 16), a = g.attributes.position;
  for (let i = 0; i < a.count; i++) {
    const u = a.getX(i), v = a.getY(i) + 0.5, w = 0.21 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.06 + v * 0.8)), 0.8) + 0.012, x = u * w * (1 - 0.35 * v ** 6);
    a.setXYZ(i, x, v * 0.42 - 0.05 * u * u * v - 0.018 * Math.exp(-u * u * 30) * v ** 4 - 0.2, 0.1 * u * u - 0.16 * (v - 0.45) ** 2 - 0.07 * v ** 5 * Math.abs(u));
  }
  g.computeVertexNormals(); return g;
}
function thread() {
  const p = new THREE.CatmullRomCurve3([[-0.2, 0, 0], [-0.07, 0.05, 0.02], [0.08, -0.02, -0.02], [0.2, 0.05, 0.03]].map((v) => new THREE.Vector3(...(v as [number, number, number]))));
  const g = new THREE.TubeGeometry(p, 18, 0.012, 6); const a = g.attributes.position;
  for (let i = 0; i < a.count; i++) { const k = 1 + c01((a.getX(i) - 0.08) / 0.12) * 1.6; a.setY(i, a.getY(i) * (0.7 + k * 0.3)); a.setZ(i, a.getZ(i) * k); }
  g.computeVertexNormals(); return g;
}
function pod() { const g = new THREE.SphereGeometry(0.085, 18, 14); const a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i), r = 1 + 0.1 * Math.cos(Math.atan2(z, x) * 6); a.setXYZ(i, x * r, a.getY(i) * 1.7, z * r); } g.computeVertexNormals(); return g; }
function chip() { const g = new THREE.BoxGeometry(0.34, 0.07, 0.12, 8, 2, 3); const a = g.attributes.position; for (let i = 0; i < a.count; i++) { const n = hash(Math.round(a.getX(i) * 90) + Math.round(a.getZ(i) * 70) * 7) - 0.5; a.setY(i, a.getY(i) + n * 0.035); a.setZ(i, a.getZ(i) * (1 + n * 0.3)); } g.computeVertexNormals(); return g; }
function gem() { const g = new THREE.IcosahedronGeometry(0.13, 1); const a = g.attributes.position; for (let i = 0; i < a.count; i++) { const k = 0.82 + hash(Math.round((a.getX(i) + a.getY(i) * 2 + a.getZ(i) * 3) * 50)) * 0.36; a.setXYZ(i, a.getX(i) * k, a.getY(i) * k, a.getZ(i) * k); } g.computeVertexNormals(); return g; }
function strap() { const g = new THREE.PlaneGeometry(0.42, 0.15, 14, 2); const a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i); a.setZ(i, Math.sin(x * 9) * 0.05); } g.computeVertexNormals(); return g; }

type Kind = { geo: () => THREE.BufferGeometry; n: number; from: number; to: number; out: number; color: string; mat: Partial<THREE.MeshStandardMaterialParameters>; size: number };
const NOTES: Kind[] = [
  { geo: thread, n: 26, from: 0.2, to: 0.42, out: 0.5, color: '#d8330f', mat: { roughness: 0.55 }, size: 1.15 },
  { geo: pod, n: 11, from: 0.23, to: 0.44, out: 0.52, color: '#8fae5a', mat: { roughness: 0.7 }, size: 1.05 },
  { geo: petal, n: 20, from: 0.44, to: 0.64, out: 0.72, color: '#b3122f', mat: { roughness: 0.5, side: THREE.DoubleSide }, size: 1.05 },
  { geo: chip, n: 13, from: 0.47, to: 0.66, out: 0.74, color: '#4b2a18', mat: { roughness: 0.92 }, size: 1.05 },
  { geo: gem, n: 16, from: 0.68, to: 0.88, out: 2, color: '#ff9a2b', mat: { roughness: 0.12, emissive: new THREE.Color('#b84a00'), emissiveIntensity: 0.55 }, size: 1 },
  { geo: strap, n: 9, from: 0.7, to: 0.9, out: 2, color: '#7a4327', mat: { roughness: 0.62, side: THREE.DoubleSide }, size: 1.05 },
];
const MOUTH = 0.42;

function Note({ k, seed, p, wide }: { k: Kind; seed: number; p: React.RefObject<number>; wide: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null!);
  const geo = useMemo(k.geo, [k]);
  const o = useMemo(() => new THREE.Object3D(), []);
  const cols = useMemo(() => Array.from({ length: k.n }, (_, i) => new THREE.Color(k.color).offsetHSL((hash(seed + i) - 0.5) * 0.025, 0, (hash(seed + i * 3) - 0.5) * 0.1)), [k, seed]);
  useEffect(() => { cols.forEach((c, i) => ref.current.setColorAt(i, c)); if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true; }, [cols]);
  useFrame((st) => {
    const t = st.clock.elapsedTime, v = p.current!;
    ref.current.visible = v > k.from - 0.01 && v < k.out + 0.16;
    if (!ref.current.visible) return;
    for (let i = 0; i < k.n; i++) {
      const a = hash(seed + i * 7.3), b = hash(seed + i * 3.1 + 50), c = hash(seed + i * 5.7 + 90);
      const u = soft(seg(v, k.from + a * 0.06, k.to + a * 0.04)), gone = soft(seg(v, k.out + b * 0.04, k.out + 0.11 + b * 0.04));
      const R = (0.85 + b * (wide ? 1.75 : 0.75)) * u + gone * 3.2, th = i * 2.399 + u * 2.6 + t * (0.1 + c * 0.08) + v * 1.5;
      const y = MOUTH + Math.sin(Math.min(1, u * 1.6) * Math.PI * 0.5) * 0.5 * (1 - u) + (c * 2.3 - 1.45) * u + Math.sin(t * 0.7 + i) * 0.05 * u + gone * 1.6;
      o.position.set(Math.cos(th) * R, y, Math.sin(th) * R * 0.72);
      o.rotation.set(t * (0.2 + a * 0.4) + i, t * (0.15 + b * 0.4) + i * 2 + u * 3, i + u * 2);
      o.scale.setScalar(Math.max(0.0001, Math.min(1, u * 3.2) * (1 - gone) * k.size * (0.75 + c * 0.5)));
      o.updateMatrix(); ref.current.setMatrixAt(i, o.matrix);
    }
    ref.current.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[geo, undefined, k.n]} frustumCulled={false}><meshStandardMaterial {...k.mat} color="#fff" envMapIntensity={0.9} /></instancedMesh>;
}

function Mist({ p, tex }: { p: React.RefObject<number>; tex: THREE.Texture }) {
  const N = 26, refs = useRef<(THREE.Sprite | null)[]>([]);
  const tones = useMemo(() => ['#ff7a2e', '#c8264a', '#ffae45'].map((c) => new THREE.Color(c)), []);
  useFrame((st) => {
    const v = p.current!, open = soft(seg(v, 0.16, 0.3)), t = st.clock.elapsedTime, tone = v < 0.46 ? 0 : v < 0.7 ? 1 : 2;
    refs.current.forEach((s, i) => {
      if (!s) return;
      const k = (t * 0.13 + i / N) % 1, a = i * 2.4 + k * 1.6, r = 0.1 + k * 1.25;
      s.position.set(Math.cos(a) * r, MOUTH + k * 1.9 - 0.05, Math.sin(a) * r * 0.6); s.scale.setScalar(0.35 + k * 1.7);
      const m = s.material as THREE.SpriteMaterial; m.opacity = open * 0.17 * Math.sin(k * Math.PI); m.color.lerp(tones[tone], 0.04);
    });
  });
  return <>{Array.from({ length: N }, (_, i) => <sprite key={i} ref={(s) => { refs.current[i] = s; }}><spriteMaterial map={tex} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0} /></sprite>)}</>;
}

function Bottle({ p, lite }: { p: React.RefObject<number>; lite: boolean }) {
  const g = useRef<THREE.Group>(null!), cap = useRef<THREE.Group>(null!), label = useMemo(labelTexture, []);
  const w = 1.15, h = 1.25, d = 0.78;
  useFrame((st) => {
    const v = p.current!, t = st.clock.elapsedTime, lift = soft(seg(v, 0.1, 0.26)), off = soft(seg(v, 0.2, 0.42));
    g.current.rotation.y = -0.55 + v * Math.PI * 2.15 + st.pointer.x * 0.12; g.current.rotation.x = 0.05 + Math.sin(t * 0.6) * 0.015 - st.pointer.y * 0.05; g.current.position.y = -0.95 + Math.sin(t * 0.8) * 0.02;
    cap.current.position.set(off * 0.85, h + 0.34 + lift * 0.45 + off * 0.28 + Math.sin(t) * 0.03 * lift, off * -0.25); cap.current.rotation.set(off * 0.5, lift * 1.4 + t * 0.12 * off, off * -0.75);
  });
  return (
    <group ref={g}>
      <RoundedBox args={[w, h, d]} radius={0.12} smoothness={6} position={[0, h / 2, 0]}>
        {lite ? <meshPhysicalMaterial color="#fff" transparent opacity={0.26} roughness={0.04} clearcoat={1} clearcoatRoughness={0.05} envMapIntensity={1.8} depthWrite={false} />
          : <MeshTransmissionMaterial backside samples={4} resolution={384} thickness={0.35} roughness={0.03} ior={1.5} chromaticAberration={0.06} anisotropicBlur={0.1} distortion={0.04} distortionScale={0.3} temporalDistortion={0} clearcoat={1} attenuationDistance={2.5} attenuationColor="#fff" color="#fff" />}
      </RoundedBox>
      <RoundedBox args={[w - 0.16, h * 0.74, d - 0.14]} radius={0.084} smoothness={4} position={[0, 0.08 + (h * 0.74) / 2, 0]}><meshStandardMaterial color="#B5622C" roughness={0.2} emissive="#B5622C" emissiveIntensity={0.28} transparent opacity={0.94} /></RoundedBox>
      <mesh position={[0, h * 0.42, d / 2 + 0.004]}><planeGeometry args={[w * 0.62, w * 0.31]} /><meshStandardMaterial map={label} roughness={0.7} /></mesh>
      <mesh position={[0, h + 0.06, 0]}><cylinderGeometry args={[0.2, 0.22, 0.14, 48]} /><meshStandardMaterial color="#d8d2de" metalness={1} roughness={0.14} /></mesh>
      <mesh position={[0, h + 0.19, 0]}><cylinderGeometry args={[0.1, 0.12, 0.16, 32]} /><meshStandardMaterial color="#e8e2ee" metalness={1} roughness={0.2} /></mesh>
      <group ref={cap}><RoundedBox args={[0.52, 0.42, 0.52]} radius={0.06} smoothness={4}><meshStandardMaterial color="#C9A45A" metalness={0.75} roughness={0.2} /></RoundedBox></group>
    </group>
  );
}

function Rig({ target, p, wide }: { target: React.RefObject<number>; p: React.RefObject<number>; wide: boolean }) {
  useFrame((st, dt) => {
    p.current = THREE.MathUtils.damp(p.current!, target.current!, 5, Math.min(dt, 0.05));
    const v = p.current, open = soft(seg(v, 0.14, 0.4));
    st.camera.position.set(Math.sin(v * 2.2) * 0.35, 0.25 + v * 0.3, (wide ? 5 : 6.6) + open * (wide ? 1.1 : 0.5)); st.camera.lookAt(wide ? -0.95 : 0, wide ? 0.05 : -0.32, 0);
  }, -1);
  return null;
}

export default function PerfumeScene({ progress, active, onReady }: { progress: React.RefObject<number>; active: boolean; onReady: () => void }) {
  const p = useRef(progress.current ?? 0), tex = useMemo(glowTexture, []);
  const [wide, setWide] = useState(() => innerWidth > 860);
  const [dpr, setDpr] = useState(() => Math.min(devicePixelRatio || 1, innerWidth > 860 ? 1.6 : 1.4));
  const [lite, setLite] = useState(() => innerWidth < 861 || matchMedia('(pointer: coarse)').matches || (navigator.hardwareConcurrency || 8) <= 4);
  useEffect(() => { const f = () => setWide(innerWidth > 860); addEventListener('resize', f); return () => removeEventListener('resize', f); }, []);
  return (
    <Canvas frameloop={active ? 'always' : 'never'} dpr={dpr} camera={{ position: [0, 0.25, 5], fov: 32 }} gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }} onCreated={() => requestAnimationFrame(onReady)}>
      <PerformanceMonitor onDecline={() => (lite ? setDpr(1) : setLite(true))} flipflops={2} />
      <Rig target={progress} p={p} wide={wide} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[3, 5, 4]} intensity={2.2} color="#ffe2bd" />
      <directionalLight position={[-5, 1, -3]} intensity={2.4} color="#ff8246" />
      <mesh position={[0, 0.1, -2.4]} scale={5.2}><planeGeometry /><meshBasicMaterial map={tex} color="#c2601f" transparent opacity={0.75} depthWrite={false} toneMapped={false} /></mesh>
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3} position={[0, 4, -3]} scale={[10, 2, 1]} />
        <Lightformer form="rect" intensity={2.2} position={[-5, 1, 0]} rotation-y={Math.PI / 2} scale={[10, 2.5, 1]} />
        <Lightformer form="rect" intensity={2.2} position={[5, 1, 0]} rotation-y={-Math.PI / 2} scale={[10, 2.5, 1]} />
        <Lightformer form="rect" color="#E6A852" intensity={2} position={[-2, -2, 3]} scale={[4, 1, 1]} />
      </Environment>
      <Bottle p={p} lite={lite} />
      <Mist p={p} tex={tex} />
      {NOTES.map((k, i) => <Note key={i} k={k} seed={i * 41 + 5} p={p} wide={wide} />)}
    </Canvas>
  );
}
