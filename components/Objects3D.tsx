'use client';

import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { useInView } from '@/lib/hooks';

function Lights() {
  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 4, 5]} intensity={2.4} />
      <pointLight position={[-4, -2, 3]} intensity={25} color="#ff4f1f" />
      <pointLight position={[4, 2, 2]} intensity={20} color="#7c5cff" />
    </>
  );
}

function Wrap({ children, cam = 6 }: { children: React.ReactNode; cam?: number }) {
  const { ref, inView } = useInView<HTMLDivElement>();
  return (
    <div ref={ref} className="obj3d">
      <Canvas frameloop={inView ? 'always' : 'never'} dpr={[1, 1.5]} camera={{ position: [0, 0, cam], fov: 38 }} gl={{ alpha: true, antialias: true }}>
        <Lights />
        {children}
      </Canvas>
    </div>
  );
}

/* ---------- crypto coins ---------- */
function Coin({ pos, speed, color, glyph }: { pos: [number, number, number]; speed: number; color: string; glyph: 'ring' | 'diamond' | 'hex' }) {
  const ref = useRef<THREE.Group>(null!);
  useFrame((_, dt) => { ref.current.rotation.y += dt * speed; });
  return (
    <Float speed={1.6} floatIntensity={1.2} rotationIntensity={0.4}>
      <group ref={ref} position={pos} rotation={[Math.PI / 2, 0, 0]}>
        <mesh>
          <cylinderGeometry args={[0.9, 0.9, 0.14, 48]} />
          <meshStandardMaterial color={color} metalness={0.75} roughness={0.25} />
        </mesh>
        {[0.075, -0.075].map((y) => (
          <group key={y} position={[0, y, 0]} rotation={[y > 0 ? 0 : Math.PI, 0, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.72, 0.035, 8, 48]} />
              <meshStandardMaterial color="#fff6d0" metalness={0.8} roughness={0.2} />
            </mesh>
            {glyph === 'diamond' && (
              <mesh rotation={[0, Math.PI / 4, 0]}><boxGeometry args={[0.55, 0.03, 0.55]} /><meshStandardMaterial color="#fff6d0" metalness={0.8} roughness={0.2} /></mesh>
            )}
            {glyph === 'hex' && (
              <mesh><cylinderGeometry args={[0.38, 0.38, 0.03, 6]} /><meshStandardMaterial color="#fff6d0" metalness={0.8} roughness={0.2} /></mesh>
            )}
            {glyph === 'ring' && (
              <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.32, 0.07, 8, 32]} /><meshStandardMaterial color="#fff6d0" metalness={0.8} roughness={0.2} /></mesh>
            )}
          </group>
        ))}
      </group>
    </Float>
  );
}

function Network() {
  const ref = useRef<THREE.Mesh>(null!);
  useFrame((_, dt) => { ref.current.rotation.y += dt * 0.15; ref.current.rotation.x += dt * 0.05; });
  return (
    <mesh ref={ref} position={[0, 0, -2]}>
      <icosahedronGeometry args={[2.6, 1]} />
      <meshBasicMaterial color="#f5c518" wireframe transparent opacity={0.18} />
    </mesh>
  );
}

export function CoinsScene() {
  return (
    <Wrap cam={7}>
      <Network />
      <Coin pos={[-1.3, 0.9, 0]} speed={1.1} color="#f5a623" glyph="ring" />
      <Coin pos={[1.4, 0.3, 0.6]} speed={-0.9} color="#8a7dff" glyph="diamond" />
      <Coin pos={[-0.1, -0.8, 1]} speed={1.4} color="#26a17b" glyph="hex" />
    </Wrap>
  );
}

/* ---------- perfume bottle + glow tablet ---------- */
function Bottle() {
  const ref = useRef<THREE.Group>(null!);
  useFrame((s) => { ref.current.rotation.y = Math.sin(s.clock.elapsedTime * 0.6) * 0.6; });
  return (
    <Float speed={1.4} floatIntensity={0.8} rotationIntensity={0.2}>
      <group ref={ref} position={[-0.85, 0.1, 0]} scale={0.8}>
        <RoundedBox args={[1.3, 1.6, 0.7]} radius={0.18} smoothness={4}>
          <meshPhysicalMaterial color="#f7e7c6" transmission={0.9} thickness={0.6} roughness={0.08} ior={1.45} transparent />
        </RoundedBox>
        <RoundedBox args={[1.0, 1.1, 0.45]} radius={0.12} smoothness={4} position={[0, -0.18, 0]}>
          <meshStandardMaterial color="#c7893a" roughness={0.2} metalness={0.1} transparent opacity={0.85} />
        </RoundedBox>
        <mesh position={[0, 0.92, 0]}><cylinderGeometry args={[0.16, 0.16, 0.25, 24]} /><meshStandardMaterial color="#d8b56d" metalness={0.9} roughness={0.2} /></mesh>
        <mesh position={[0, 1.2, 0]}><cylinderGeometry args={[0.34, 0.34, 0.36, 32]} /><meshStandardMaterial color="#1a1612" metalness={0.6} roughness={0.25} /></mesh>
      </group>
    </Float>
  );
}

function Tablet() {
  const tab = useRef<THREE.Group>(null!);
  const bubbles = useRef<THREE.Group>(null!);
  useFrame((s, dt) => {
    tab.current.rotation.x = 0.9 + Math.sin(s.clock.elapsedTime) * 0.15;
    tab.current.rotation.z += dt * 0.4;
    bubbles.current.children.forEach((b, i) => {
      b.position.y += dt * (0.4 + (i % 4) * 0.15);
      if (b.position.y > 1.6) b.position.y = -0.4;
    });
  });
  return (
    <group position={[0.95, -0.2, 0]} scale={0.75}>
      <Float speed={1.8} floatIntensity={0.8} rotationIntensity={0.3}>
        <group ref={tab}>
          <mesh><cylinderGeometry args={[0.8, 0.8, 0.26, 48]} /><meshStandardMaterial color="#ffb199" roughness={0.85} /></mesh>
          <mesh position={[0, 0.135, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.2, 0.62, 40]} /><meshStandardMaterial color="#ff8a75" roughness={0.9} /></mesh>
        </group>
      </Float>
      <group ref={bubbles}>
        {Array.from({ length: 14 }).map((_, i) => (
          <mesh key={i} position={[Math.sin(i * 2.1) * 0.7, -0.4 + (i / 14) * 2, Math.cos(i * 1.7) * 0.4]}>
            <sphereGeometry args={[0.04 + (i % 3) * 0.025, 12, 12]} />
            <meshStandardMaterial color="#ffffff" transparent opacity={0.55} roughness={0.1} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export function StoreScene() {
  return (
    <Wrap cam={6.5}>
      <Bottle />
      <Tablet />
    </Wrap>
  );
}
