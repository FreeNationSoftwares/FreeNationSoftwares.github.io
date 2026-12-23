'use client';

import { useMemo, useRef } from 'react';
import type { ThreeElements } from '@react-three/fiber';
import * as THREE from 'three';
import { Bake, useTick, Ball, Box, Coin, Cyl, Puck, Ring, geo, label, mat, paint, hash } from './kit';

/* the things that appear both in the pile and in their own world */
type G = ThreeElements['group'];

export function Lock({ open = 0, turn, ...p }: { open?: number; turn?: React.RefObject<{ up: number }> } & G) {
  const sh = useRef<THREE.Group>(null!);
  useTick(() => { const v = turn?.current.up ?? open; sh.current.position.y = 0.62 + v * 0.34; sh.current.rotation.y = v * 0.9; });
  const steel = mat('#e9ecff', { r: 0.2, m: 0.85 }), body = mat('#4b45f2', { r: 0.28 });
  return (
    <group {...p}>
      <group ref={sh} position={[-0.36, 0.62, 0]}><Bake k="shackle" position-x={0.36}>
        <mesh geometry={geo('shackle', () => new THREE.TorusGeometry(0.36, 0.1, 18, 40, Math.PI))} material={steel} position-y={0.34} castShadow />
        <Cyl a={[0.1, 0.1, 0.5]} m={steel} position={[-0.36, 0.1, 0]} /><Cyl a={[0.1, 0.1, 0.36]} m={steel} position={[0.36, 0.17, 0]} />
      </Bake></group>
      <Bake k="lock"><Box a={[1.3, 1.08, 0.56]} rd={0.2} m={body} />
      <Cyl a={[0.2, 0.2, 0.06]} m={mat('#ffc53a', { r: 0.3, m: 0.4 })} rotation-x={Math.PI / 2} position={[0, 0.08, 0.29]} />
      <Cyl a={[0.075, 0.075, 0.03]} m={mat('#17143f')} rotation-x={Math.PI / 2} position={[0, 0.11, 0.325]} still /><Box a={[0.07, 0.17, 0.03]} rd={0.02} m={mat('#17143f')} position={[0, 0.01, 0.325]} still /></Bake>
    </group>
  );
}

const rotor = mat('#46f0ff', { r: 0.3, e: 0.5, o: 0.5, side: THREE.DoubleSide });
export function Drone({ hot = true, ...p }: { hot?: boolean } & G) {
  const r = useRef<(THREE.Group | null)[]>([]);
  useTick((_, dt) => r.current.forEach((x, i) => { if (x) x.rotation.y += dt * (i % 2 ? 26 : -26); }));
  const hull = mat('#aab0c4', { r: 0.4, m: 0.35, flat: true }), dark = mat('#3b3f55', { r: 0.5, m: 0.3 });
  return (
    <group {...p}>
      <Bake k={`drone${hot}`}><mesh geometry={geo('hull', () => { const g = new THREE.IcosahedronGeometry(0.36, 1); g.scale(1, 0.82, 1); return g; })} material={hull} castShadow />
      <Ring a={[0.17, 0.045]} m={dark} position={[0, 0, 0.29]} still /><Ball a={0.155} m={mat('#ff2d4d', { r: 0.15, e: hot ? 1.3 : 0.4 })} position={[0, 0, 0.25]} still />
      {[-1, 1].map((x) => <group key={x}><Cyl a={[0.012, 0.02, 0.3]} n={8} m={dark} position={[x * 0.12, 0.38, -0.05]} rotation-z={x * -0.35} /><Cyl a={[0.045, 0.045, 0.28]} n={14} m={dark} position={[x * 0.17, -0.25, 0.16]} rotation-x={Math.PI / 2} /></group>)}
      {[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, z], i) => (
        <group key={i}>
          <mesh geometry={geo('arm', () => new THREE.CapsuleGeometry(0.035, 0.42, 4, 8))} material={dark} position={[x * 0.42, 0.08, z * 0.24]} rotation={[0, x * z * -0.52, Math.PI / 2 - x * 0.16]} castShadow />
          <group position={[x * 0.72, 0.16, z * 0.38]}><Cyl a={[0.055, 0.07, 0.12]} n={16} m={dark} /><Ring a={[0.31, 0.02]} m={mat('#46f0ff', { e: 0.5 })} rotation-x={Math.PI / 2} position-y={0.08} still /></group>
        </group>
      ))}</Bake>
      {[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, z], i) => <group key={i} ref={(e) => { r.current[i] = e; }} position={[x * 0.72, 0.24, z * 0.38]}><Bake k="rotor"><mesh geometry={geo('blade', () => new THREE.CylinderGeometry(0.3, 0.3, 0.012, 32))} material={rotor} /><Box a={[0.56, 0.02, 0.05]} rd={0.008} m={mat('#d9fbff', { e: 0.3 })} still /></Bake></group>)}
    </group>
  );
}

const seam = mat('#fff3dc', { r: 0.7 });
export const CricketBall = (p: G) => <group {...p}><Bake k="cball"><Ball a={0.3} m={mat('#d3202f', { r: 0.25 })} />{[-0.035, 0.035].map((y) => <Ring key={y} a={[0.298, 0.012]} m={seam} rotation-x={Math.PI / 2} position-y={y} still />)}</Bake></group>;

export function Bat(p: G) {
  return <group {...p}><Bake k="bat"><Box a={[0.36, 1.25, 0.15]} rd={0.07} m={mat('#f2cf91', { r: 0.5 })} position-y={0.62} /><Box a={[0.1, 1.05, 0.12]} rd={0.05} m={mat('#e6b867', { r: 0.5 })} position={[0, 0.6, -0.07]} /><Cyl a={[0.055, 0.055, 0.62]} m={mat('#e2362f', { r: 0.6 })} position-y={1.5} /><Ball a={0.06} m={mat('#e2362f', { r: 0.6 })} position-y={1.81} /></Bake></group>;
}

export function Bottle({ cap, ...p }: { cap?: React.RefObject<THREE.Group> } & G) {
  const lab = useMemo(() => mat('#ffffff', { r: 0.7, map: paint(512, 256, (g) => { g.fillStyle = '#f6f1e8'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#1a1018'; g.textAlign = 'center'; g.font = '500 96px "Bodoni Moda Variable", Didot, serif'; g.fillText('Sillage', 256, 140); g.font = '600 26px "Geist Variable", sans-serif'; g.fillText('Oud Kesar', 256, 196); }) }), []);
  return (
    <group {...p}>
      <Box a={[1.1, 1.2, 0.72]} rd={0.14} m={mat('#fff1e2', { r: 0.06, o: 0.3 })} still /><Box a={[0.94, 0.92, 0.57]} rd={0.1} m={mat('#ff8b35', { r: 0.2, e: 0.22 })} position-y={-0.06} />
      <mesh geometry={geo('lab', () => new THREE.PlaneGeometry(0.72, 0.36))} material={lab} position={[0, -0.08, 0.366]} />
      <Cyl a={[0.19, 0.21, 0.13]} m={mat('#f3e7d6', { r: 0.18, m: 0.8 })} position-y={0.66} /><Cyl a={[0.09, 0.1, 0.16]} m={mat('#f3e7d6', { r: 0.18, m: 0.8 })} position-y={0.78} />
      <group ref={cap} position-y={0.95}><Box a={[0.5, 0.42, 0.5]} rd={0.07} m={mat('#e9b85a', { r: 0.22, m: 0.65 })} /></group>
    </group>
  );
}

export function House({ lit, ...p }: { lit?: THREE.Material } & G) {
  const wall = mat('#ffffff', { r: 0.6 }), roof = mat('#ff5a4d', { r: 0.5 }), win = lit ?? mat('#ffdf7e', { e: 0.6 }), trim = mat('#0f3b66', { r: 0.5 });
  const W = (x: number, y: number, z: number, ry = 0) => <group position={[x, y, z]} rotation-y={ry}><Box a={[0.34, 0.36, 0.05]} rd={0.03} m={trim} still /><Box a={[0.26, 0.28, 0.06]} rd={0.02} m={win} still position-z={0.005} /></group>;
  return (
    <group {...p}><Bake k={`house${win.uuid}`}>
      <Box a={[1.5, 1.05, 1.1]} rd={0.05} m={wall} position-y={0.52} />
      <mesh geometry={geo('roof', () => { const s = new THREE.Shape(); s.moveTo(-0.92, 0); s.lineTo(0.92, 0); s.lineTo(0, 0.72); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 1.26, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3 }); g.translate(0, 0, -0.63); return g; })} material={roof} position-y={1.05} castShadow receiveShadow />
      <Box a={[0.2, 0.5, 0.2]} rd={0.03} m={wall} position={[0.48, 1.6, -0.2]} /><Box a={[0.26, 0.08, 0.26]} rd={0.03} m={trim} position={[0.48, 1.86, -0.2]} />
      <Box a={[0.32, 0.62, 0.06]} rd={0.04} m={trim} position={[0, 0.31, 0.56]} /><Ball a={0.03} m={mat('#ffc53a', { m: 0.6 })} position={[0.09, 0.32, 0.6]} still />
      {W(-0.47, 0.6, 0.55)}{W(0.47, 0.6, 0.55)}{W(0.75, 0.6, 0, Math.PI / 2)}<Cyl a={[0.15, 0.15, 0.05]} m={win} rotation-x={Math.PI / 2} position={[0, 1.38, 0.68]} still /><Ring a={[0.16, 0.025]} m={trim} position={[0, 1.38, 0.7]} still />
    </Bake></group>
  );
}

export function Planet({ c = '#ff9e5e', ring = '#ffd98a', s = 1, ...p }: { c?: string; ring?: string; s?: number } & Omit<G, 'scale'>) {
  const m = useMemo(() => mat('#ffffff', { r: 0.55, map: paint(64, 256, (g) => { const k = new THREE.Color(c); for (let y = 0; y < 256; y += 1) { const n = Math.sin(y * 0.09) * 0.5 + Math.sin(y * 0.23 + 2) * 0.3 + hash(Math.floor(y / 14)) * 0.5; g.fillStyle = `#${k.clone().offsetHSL(n * 0.015, 0, n * 0.075 - 0.02).getHexString()}`; g.fillRect(0, y, 64, 1); } }) }), [c]);
  return <group {...p}><group scale={s} rotation={[0.35, 0, 0.3]}><Ball a={0.32} m={m} /><mesh geometry={geo('pring', () => new THREE.TorusGeometry(0.52, 0.07, 2, 72))} material={mat(ring, { r: 0.5, side: THREE.DoubleSide })} rotation-x={Math.PI / 2} scale={[1, 1, 0.15]} castShadow /></group></group>;
}

export function Tablet({ s = 1, ...p }: { s?: number } & Omit<G, 'scale'>) {
  return <group {...p}><Bake k="tablet" scale={s}><Puck a={[0.36, 0.2]} bv={0.06} m={mat('#fff0dd', { r: 0.85 })} /><Box a={[0.5, 0.03, 0.03]} rd={0.01} m={mat('#ffc27a', { r: 0.8 })} position-y={0.1} still /></Bake></group>;
}

/* a wedge of a big coin, used whole and sliced */
export const wedge = (R: number, h: number, from: number, len: number) => geo(`w${R},${h},${from},${len}`, () => {
  const s = new THREE.Shape(); s.moveTo(0, 0); s.absarc(0, 0, R, from, from + len, false); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 3, curveSegments: 40 }); g.rotateX(-Math.PI / 2); return g;
});

export function News({ s = 1, ...p }: { s?: number } & Omit<G, 'scale'>) {
  const m = useMemo(() => mat('#ffffff', { r: 0.85, map: newsTex() }), []);
  return <group {...p}><Bake k="news" scale={s} rotation-z={Math.PI / 2}><Cyl a={[0.16, 0.16, 0.95]} m={m} /><Cyl a={[0.1, 0.1, 0.97]} m={mat('#d8cdbb', { r: 0.9 })} still /><Ring a={[0.165, 0.02]} m={mat('#ff3d2e')} rotation-x={Math.PI / 2} still /></Bake></group>;
}
let nt: THREE.Texture | null = null;
export function newsTex() {
  if (nt) return nt;
  nt = paint(384, 512, (g) => { g.fillStyle = '#fff8ea'; g.fillRect(0, 0, 384, 512); g.fillStyle = '#1d1512'; g.font = '800 74px "Gabarito Variable", sans-serif'; g.textAlign = 'center'; g.fillText('NEWS', 192, 84); g.fillRect(28, 104, 328, 5); g.fillStyle = '#ff5a3c'; g.fillRect(28, 128, 190, 150); g.fillStyle = '#ffd44d'; g.beginPath(); g.arc(150, 200, 40, 0, 7); g.fill(); g.fillStyle = '#8d8073'; for (let i = 0; i < 8; i++) g.fillRect(234, 132 + i * 19, 122 - (i % 3) * 18, 7); for (let i = 0; i < 10; i++) { g.fillRect(28, 300 + i * 19, 156 - (i % 4) * 14, 7); g.fillRect(200, 300 + i * 19, 156 - ((i + 2) % 4) * 14, 7); } });
  return nt;
}

export function Shield(p: G) {
  const g = geo('shield', () => { const s = new THREE.Shape(); s.moveTo(0, 0.62); s.bezierCurveTo(0.2, 0.5, 0.38, 0.45, 0.54, 0.45); s.bezierCurveTo(0.56, -0.05, 0.4, -0.45, 0, -0.68); s.bezierCurveTo(-0.4, -0.45, -0.56, -0.05, -0.54, 0.45); s.bezierCurveTo(-0.38, 0.45, -0.2, 0.5, 0, 0.62); const e = new THREE.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 5, curveSegments: 20 }); e.center(); return e; });
  return <group {...p}><Bake k="shield"><mesh geometry={g} material={mat('#ffffff', { r: 0.3 })} castShadow /><mesh geometry={g} material={mat('#2fd48a', { r: 0.35 })} scale={[0.78, 0.78, 0.9]} position-z={0.05} /><group position={[-0.03, -0.1, 0.2]} rotation-z={0.8}><Box a={[0.09, 0.28, 0.08]} rd={0.035} m={mat('#fff')} position={[-0.17, 0.06, 0]} still /><Box a={[0.5, 0.09, 0.08]} rd={0.035} m={mat('#fff')} position={[0.04, -0.06, 0]} still /></group></Bake></group>;
}
export { Coin };
export const signTex = label;
