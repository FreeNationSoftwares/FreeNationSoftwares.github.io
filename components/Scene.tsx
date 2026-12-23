'use client';

import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { RoundedBox, Html, Float } from '@react-three/drei';
import * as THREE from 'three';
import { Screen } from './Screens';
import { useInView } from '@/lib/hooks';

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const easeOutBack = (x: number) => 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2);
const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

/* Phone body 1.5 x 3.1 units. Screen HTML is 260 x 550 px.
   drei <Html transform>: 1px ≈ distanceFactor / 400 units → 2.1 gives 260px ≈ 1.36u */
function Phone3D({ id, color }: { id: string; color: string }) {
  return (
    <group>
      <RoundedBox args={[1.5, 3.1, 0.16]} radius={0.2} smoothness={4}>
        <meshStandardMaterial color="#111114" metalness={0.6} roughness={0.3} />
      </RoundedBox>
      <mesh position={[0, 0, -0.09]}>
        <planeGeometry args={[1.58, 3.18]} />
        <meshBasicMaterial color={color} transparent opacity={0.18} />
      </mesh>
      <Html transform distanceFactor={2.1} position={[0, 0, 0.085]} style={{ pointerEvents: 'none' }} zIndexRange={[10, 0]}>
        <div className="scr3d"><Screen id={id} /></div>
      </Html>
    </group>
  );
}

/* the "F" mark that shatters at the start, then the phones pop out of it */
function IntroF({ t0 }: { t0: React.MutableRefObject<number> }) {
  const parts = useRef<THREE.Group>(null!);
  const bars: [number, number, number, number][] = [
    [-0.35, 0, 0.36, 2.4],   // stem
    [0.35, 1.02, 1.1, 0.36], // top bar
    [0.2, 0.1, 0.8, 0.34],   // middle bar
  ];
  const dirs = [[-3, -1, 2], [3, 2, 1], [2.5, -2, 2]];
  useFrame((s) => {
    const t = s.clock.elapsedTime - t0.current;
    const p = easeInOut(clamp((t - 0.35) / 0.9));
    parts.current.visible = p < 1;
    parts.current.children.forEach((c, i) => {
      const d = dirs[i];
      c.position.set(bars[i][0] + d[0] * p, bars[i][1] + d[1] * p, d[2] * p);
      c.rotation.set(p * 3 * (i + 1), p * 2, p * 4);
      c.scale.setScalar(Math.max(0.001, 1 - p));
    });
    parts.current.rotation.y = Math.sin(t * 2) * 0.15 * (1 - p);
  });
  return (
    <group ref={parts}>
      {bars.map(([x, y, w, h], i) => (
        <mesh key={i} position={[x, y, 0]}>
          <boxGeometry args={[w, h, 0.4]} />
          <meshStandardMaterial color="#7b6bff" roughness={0.3} metalness={0.4} emissive="#3a2fa0" emissiveIntensity={0.4} />
        </mesh>
      ))}
    </group>
  );
}

function Rig() {
  const g = useRef<THREE.Group>(null!);
  const L = useRef<THREE.Group>(null!), C = useRef<THREE.Group>(null!), R = useRef<THREE.Group>(null!);
  const t0 = useRef(-1);
  useFrame((state, dt) => {
    if (t0.current < 0) t0.current = state.clock.elapsedTime;
    const t = state.clock.elapsedTime - t0.current;
    const pop = (d: number) => Math.max(0.001, easeOutBack(clamp((t - d) / 0.8)));
    const sy = clamp(window.scrollY / (window.innerHeight * 0.9)); // scroll story 0 → 1
    const { x, y } = state.pointer;

    g.current.rotation.y = THREE.MathUtils.damp(g.current.rotation.y, x * 0.3, 4, dt);
    g.current.rotation.x = THREE.MathUtils.damp(g.current.rotation.x, -y * 0.15, 4, dt);

    // fan out + tilt as you scroll
    L.current.position.set(-1.9 - sy * 1.6, -0.25 + sy * 0.6, -0.6 - sy * 0.8);
    L.current.rotation.set(sy * 0.3, 0.42 + sy * 0.7, 0.06 + sy * 0.25);
    R.current.position.set(1.9 + sy * 1.6, -0.15 + sy * 0.4, -0.6 - sy * 0.8);
    R.current.rotation.set(sy * 0.3, -0.42 - sy * 0.7, -0.06 - sy * 0.25);
    C.current.position.set(0, 0.1 + sy * 1.2, 0.4 + sy * 1.6);
    C.current.rotation.set(-sy * 0.5, sy * Math.PI * 0.35, 0);

    L.current.scale.setScalar(pop(1.0));
    C.current.scale.setScalar(pop(0.85));
    R.current.scale.setScalar(pop(1.15));
  });
  return (
    <>
      {/* first drei <Html> in a canvas can mount empty — this hidden one absorbs that */}
      <Html position={[0, 0, -50]} style={{ display: 'none' }}><span /></Html>
      <IntroF t0={t0} />
      <group ref={g} position={[0, -0.05, 0]}>
        <group ref={L}><Float speed={1.4} rotationIntensity={0.15} floatIntensity={0.5}><Phone3D id="unpass" color="#7b6bff" /></Float></group>
        <group ref={C}><Float speed={1.8} rotationIntensity={0.1} floatIntensity={0.6}><Phone3D id="cryptora" color="#7b6bff" /></Float></group>
        <group ref={R}><Float speed={1.5} rotationIntensity={0.15} floatIntensity={0.5}><Phone3D id="jyotara" color="#7b6bff" /></Float></group>
      </group>
    </>
  );
}

export default function Scene() {
  const { ref, inView } = useInView<HTMLDivElement>('0px', true);
  return (
    <div ref={ref} style={{ width: '100%', height: '100%' }}>
      <Canvas
        frameloop={inView ? 'always' : 'never'}
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 9], fov: 36 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <ambientLight intensity={0.7} />
        <directionalLight position={[4, 5, 6]} intensity={2.2} />
        <pointLight position={[-5, -2, 3]} intensity={30} color="#7b6bff" />
        <pointLight position={[5, 2, 2]} intensity={22} color="#b3a9ff" />
        <Rig />
      </Canvas>
    </div>
  );
}
