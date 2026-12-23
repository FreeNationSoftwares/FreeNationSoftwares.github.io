'use client';

import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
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

export default function Scene({ shots, onReady }: { shots: string[]; onReady: () => void }) {
  const { ref, inView } = useInView<HTMLDivElement>('0px', true);
  return (
    <div ref={ref} className="scene">
      <Canvas frameloop={inView ? 'always' : 'never'} dpr={[1, 1.75]} camera={{ position: [0, 0, 8.4], fov: 24 }} gl={{ antialias: true, alpha: true }}>
        <ambientLight intensity={0.8} />
        <directionalLight position={[3, 6, 6]} intensity={2.4} />
        <directionalLight position={[-6, 2, -2]} intensity={3} color="#b9b2ff" />
        <Phones shots={shots} onReady={onReady} />
      </Canvas>
    </div>
  );
}
