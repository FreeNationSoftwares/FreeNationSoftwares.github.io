'use client';

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, PerformanceMonitor, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { useInView } from '@/lib/hooks';

const clamp = (v: number) => Math.min(1, Math.max(0, v));

function roundRect(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

/* screen plane with 0..1 UVs, so a screenshot maps straight onto it */
function screenGeo(w: number, h: number, r: number) {
  const g = new THREE.ShapeGeometry(roundRect(w, h, r), 16);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + w / 2) / w, (p.getY(i) + h / 2) / h);
  return g;
}

function bodyGeo(w: number, h: number, r: number, d: number) {
  const g = new THREE.ExtrudeGeometry(roundRect(w, h, r), { depth: d, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.018, bevelSegments: 3, curveSegments: 16 });
  g.translate(0, 0, -d / 2);
  return g;
}

/* x, y, z, rotY per phone; the middle one leads */
const SLOTS: [number, number, number, number][] = [
  [0, 0, 0.7, 0], [-1.72, -0.16, 0, 0.34], [1.72, -0.16, 0, -0.34], [-3.3, -0.42, -0.9, 0.55], [3.3, -0.42, -0.9, -0.55],
];

function Phones({ shots, onReady }: { shots: string[]; onReady: () => void }) {
  const tex = useTexture(shots.map((s) => `/shots/${s}.webp`));
  const geo = useMemo(() => screenGeo(1.4, 2.96, 0.175), []);
  const body = useMemo(() => bodyGeo(1.47, 3.03, 0.21, 0.1), []);
  const root = useRef<THREE.Group>(null!);
  const items = useRef<(THREE.Group | null)[]>([]);
  const { gl } = useThree();
  useEffect(() => {
    tex.forEach((t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = gl.capabilities.getMaxAnisotropy(); t.needsUpdate = true; });
    onReady();
  }, [tex, gl, onReady]);
  useFrame((st, dt) => {
    const t = st.clock.elapsedTime;
    const k = clamp(window.scrollY / (window.innerHeight * 0.9));
    root.current.rotation.y = THREE.MathUtils.damp(root.current.rotation.y, st.pointer.x * 0.16, 3, dt);
    root.current.rotation.x = THREE.MathUtils.damp(root.current.rotation.x, -st.pointer.y * 0.07, 3, dt);
    items.current.forEach((g, i) => {
      if (!g) return;
      const [x, y, z, ry] = SLOTS[i];
      g.position.set(x * (1 + k * 0.22), y + Math.sin(t * 0.8 + i * 1.3) * 0.045 + k * (i === 0 ? 0.35 : 0.1), z + (i === 0 ? k * 0.7 : 0));
      g.rotation.set(0, ry * (1 - k * 0.7), 0);
    });
  });
  return (
    <group ref={root}>
      {tex.map((t, i) => (
        <group key={i} ref={(g) => { items.current[i] = g; }}>
          <mesh geometry={body}><meshStandardMaterial color="#4a4b52" metalness={0.75} roughness={0.35} /></mesh>
          <mesh geometry={geo} position={[0, 0, 0.0695]}><meshBasicMaterial map={t} toneMapped={false} /></mesh>
        </group>
      ))}
    </group>
  );
}

/* one small object from each product, drifting around the phones */
function star() {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 0.13 : 0.3; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.04, bevelSegments: 4 }); g.center(); return g;
}
function plane() {
  const g = new THREE.BufferGeometry(), n = [0.42, 0, 0], l = [-0.34, 0.07, 0.3], r = [-0.34, 0.07, -0.3], a = [-0.3, 0.02, 0.05], b = [-0.3, 0.02, -0.05], k = [-0.26, -0.16, 0];
  g.setAttribute('position', new THREE.Float32BufferAttribute([...n, ...l, ...a, ...n, ...b, ...r, ...n, ...a, ...k, ...n, ...k, ...b], 3)); g.computeVertexNormals(); return g;
}
function coinFace() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d')!;
  g.fillStyle = '#e9b23a'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#a86f0c'; g.lineWidth = 9; g.beginPath(); g.arc(128, 128, 98, 0, 7); g.stroke();
  g.fillStyle = '#8a5607'; g.font = '700 142px "Geist Variable", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('F', 130, 137);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.center.set(0.5, 0.5); t.rotation = Math.PI / 2; return t;
}
const AT: [number, number, number, number][] = [[-2.62, 1.42, 1, 1], [2.72, 1.5, 0.7, 1.05], [-0.98, 1.72, -0.3, 0.8], [1.05, -1.5, 1.7, 0.72], [-1.2, -1.36, 1.8, 0.8], [4.35, 0.95, -0.6, 1]];
/* the canvas reaches 220px above the phones so nothing is cut off; this keeps the phones where they were */
const HEAD = 220;
function Frame({ children }: { children: React.ReactNode }) {
  const g = useRef<THREE.Group>(null!), { size, camera } = useThree();
  useLayoutEffect(() => {
    const old = Math.max(200, size.height - HEAD), cam = camera as THREE.PerspectiveCamera, half = Math.tan((12 * Math.PI) / 180);
    cam.fov = (2 * Math.atan((half * size.height) / old) * 180) / Math.PI; cam.updateProjectionMatrix();
    g.current.position.y = -((HEAD / 2) * 2 * 8.4 * half) / old;
  }, [size, camera]);
  return <group ref={g}>{children}</group>;
}
function Things() {
  const root = useRef<THREE.Group>(null!), it = useRef<(THREE.Group | null)[]>([]);
  const a = useMemo(() => ({ star: star(), plane: plane(), face: coinFace() }), []);
  useFrame((st, dt) => {
    const t = st.clock.elapsedTime, k = clamp(window.scrollY / (window.innerHeight * 0.9));
    root.current.position.x = THREE.MathUtils.damp(root.current.position.x, st.pointer.x * -0.28, 3, dt); root.current.position.y = THREE.MathUtils.damp(root.current.position.y, st.pointer.y * -0.16, 3, dt);
    it.current.forEach((g, i) => { if (!g) return; const [x, y, z, s] = AT[i]; g.position.set(x * (1 + k * 0.5), y + Math.sin(t * 0.9 + i * 1.9) * 0.1 + k * (i % 2 ? 0.9 : -0.5), z + k); g.rotation.set(Math.sin(t * 0.5 + i) * 0.35 + (i === 1 ? 0.2 : 0), t * (i === 1 ? 0.25 : 0.55) * (i % 2 ? 1 : -1) + i + k * 4, Math.cos(t * 0.4 + i) * 0.25); g.scale.setScalar(s); });
  });
  const G = (i: number, c: React.ReactNode) => <group key={i} ref={(g) => { it.current[i] = g; }}>{c}</group>;
  const coin = <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.27, 0.27, 0.06, 56]} /><meshStandardMaterial attach="material-0" color="#d79a1e" metalness={0.9} roughness={0.28} /><meshStandardMaterial attach="material-1" map={a.face} metalness={0.55} roughness={0.32} /><meshStandardMaterial attach="material-2" map={a.face} metalness={0.55} roughness={0.32} /></mesh>;
  return (
    <group ref={root}>
      {G(0, coin)}
      {G(1, <mesh geometry={a.plane}><meshStandardMaterial color="#5db4ff" roughness={0.35} side={THREE.DoubleSide} flatShading /></mesh>)}
      {G(2, <mesh geometry={a.star}><meshStandardMaterial color="#ffc23d" metalness={0.7} roughness={0.22} /></mesh>)}
      {G(3, <><mesh><sphereGeometry args={[0.24, 40, 30]} /><meshStandardMaterial color="#b3141f" roughness={0.32} /></mesh>{[-0.02, 0.02].map((y) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.24, 0.007, 8, 60]} /><meshStandardMaterial color="#f5ead8" /></mesh>)}</>)}
      {G(4, coin)}
      {G(5, <mesh geometry={a.star}><meshStandardMaterial color="#c78bff" metalness={0.6} roughness={0.25} /></mesh>)}
    </group>
  );
}

export default function Scene({ shots, onReady, onSlow }: { shots: string[]; onReady: () => void; onSlow: () => void }) {
  const [dpr, setDpr] = useState(() => Math.min(1.75, devicePixelRatio || 1));
  const { ref, inView } = useInView<HTMLDivElement>('0px', true);
  return (
    <div ref={ref} className="scene">
      <Canvas eventSource={document.documentElement} eventPrefix="client" frameloop={inView ? 'always' : 'never'} dpr={dpr} camera={{ position: [0, 0, 8.4], fov: 24 }} gl={{ antialias: true, alpha: true }}>
        <ambientLight intensity={0.8} />
        <directionalLight position={[3, 6, 6]} intensity={2.4} />
        <directionalLight position={[-6, 2, -2]} intensity={3} color="#b9b2ff" />
        {/* sharpness goes first; a machine that still cannot keep up gets the flat phones back */}
        <PerformanceMonitor bounds={() => [28, 200]} onDecline={() => (dpr > 0.8 ? setDpr(0.75) : onSlow())} />
        <Environment resolution={128} frames={1}>
          <Lightformer form="rect" intensity={3} position={[0, 4, 2]} scale={[8, 2, 1]} onUpdate={(l) => l.lookAt(0, 0, 0)} />
          <Lightformer form="rect" intensity={2} position={[-5, 0, 2]} scale={[2, 6, 1]} onUpdate={(l) => l.lookAt(0, 0, 0)} />
          <Lightformer form="rect" intensity={2} color="#b9b2ff" position={[5, 0, 1]} scale={[2, 6, 1]} onUpdate={(l) => l.lookAt(0, 0, 0)} />
        </Environment>
        <Frame>
        <Things />
        <Phones shots={shots} onReady={onReady} />
        </Frame>
      </Canvas>
    </div>
  );
}
