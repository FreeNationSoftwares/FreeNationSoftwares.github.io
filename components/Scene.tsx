'use client';

import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { RoundedBox, Html, Float, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { Screen } from './Screens';

/* Phone body: 1.5 x 3.1 units. Screen HTML is 260 x 550 px.
   In drei <Html transform>, 1px ≈ distanceFactor / 400 units, so 2.1 → 260px ≈ 1.36u. */
function Phone3D({ id, color, ...props }: { id: string; color: string } & any) {
  return (
    <group {...props}>
      <RoundedBox args={[1.5, 3.1, 0.16]} radius={0.2} smoothness={8}>
        <meshPhysicalMaterial color="#111114" metalness={0.7} roughness={0.25} clearcoat={1} clearcoatRoughness={0.15} />
      </RoundedBox>
      {/* coloured rim glow */}
      <mesh position={[0, 0, -0.09]}>
        <planeGeometry args={[1.56, 3.16]} />
        <meshBasicMaterial color={color} transparent opacity={0.35} />
      </mesh>
      <Html transform distanceFactor={2.1} position={[0, 0, 0.085]} style={{ pointerEvents: 'none' }} zIndexRange={[10, 0]}>
        <div className="scr3d"><Screen id={id} /></div>
      </Html>
    </group>
  );
}

function Rig() {
  const g = useRef<THREE.Group>(null!);
  useFrame((state, dt) => {
    const { x, y } = state.pointer;
    const sy = typeof window !== 'undefined' ? Math.min(window.scrollY / 900, 1) : 0;
    g.current.rotation.y = THREE.MathUtils.damp(g.current.rotation.y, x * 0.35, 4, dt);
    g.current.rotation.x = THREE.MathUtils.damp(g.current.rotation.x, -y * 0.2 + sy * 0.4, 4, dt);
    g.current.position.y = THREE.MathUtils.damp(g.current.position.y, sy * 1.2, 4, dt);
  });
  return (
    <group ref={g}>
      <Float speed={1.4} rotationIntensity={0.15} floatIntensity={0.5}>
        <Phone3D id="unpass" color="#2f6bff" position={[-1.85, -0.25, -0.6]} rotation={[0, 0.42, 0.06]} />
      </Float>
      <Float speed={1.8} rotationIntensity={0.1} floatIntensity={0.6}>
        <Phone3D id="jyotara" color="#9b6bff" position={[0, 0.1, 0.4]} rotation={[0, -0.05, 0]} />
      </Float>
      <Float speed={1.5} rotationIntensity={0.15} floatIntensity={0.5}>
        <Phone3D id="calcx" color="#ff8a00" position={[1.85, -0.15, -0.6]} rotation={[0, -0.42, -0.06]} />
      </Float>
    </group>
  );
}

export default function Scene() {
  return (
    <Canvas dpr={[1, 2]} camera={{ position: [0, 0, 7.2], fov: 36 }} gl={{ antialias: true, alpha: true }}>
      <ambientLight intensity={0.6} />
      <directionalLight position={[4, 5, 6]} intensity={2.2} />
      <pointLight position={[-5, -2, 3]} intensity={30} color="#ff4f1f" />
      <pointLight position={[5, 2, 2]} intensity={25} color="#7c5cff" />
      <Rig />
      <ContactShadows position={[0, -2.1, 0]} opacity={0.35} scale={10} blur={2.6} far={4} />
    </Canvas>
  );
}
