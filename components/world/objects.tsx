'use client';

import { useMemo, useRef } from 'react';
import type { ThreeElements } from '@react-three/fiber';
import * as THREE from 'three';
import { Bake, useTick, Ball, Box, Coin, Cyl, Puck, Ring, geo, label, mat, paint, hash } from './kit';

/* the things that appear both in the pile and in their own world */
type G = ThreeElements['group'];

/* PDF Kitchen's chef: a page with a hat. Stands on its feet at y = 0. */
export function Chef({ hat, ...p }: { hat?: React.Ref<THREE.Group> } & G) {
  const eyes = useRef<THREE.Group>(null!), white = mat('#ffffff', { r: 0.55, e: 0.16 }), amber = mat('#f59e0b', { r: 0.4 }), ink = mat('#312e81', { r: 0.4 });
  const tag = useMemo(() => mat('#ffffff', { r: 0.5, map: label('PDF', 256, 112, 92, '#ffffff', '#f59e0b') }), []);
  const page = () => { const w = 0.72, b = 0, t = 1.6, r = 0.17, c = 0.36, q = new THREE.Shape(); q.moveTo(-w + r, b); q.lineTo(w - c, b); q.lineTo(w, b + c); q.lineTo(w, t - r); q.quadraticCurveTo(w, t, w - r, t); q.lineTo(-w + r, t); q.quadraticCurveTo(-w, t, -w, t - r); q.lineTo(-w, b + r); q.quadraticCurveTo(-w, b, -w + r, b); return new THREE.ExtrudeGeometry(q, { depth: 0.26, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.04, bevelSegments: 3, curveSegments: 10 }); };
  const fold = () => { const w = 0.75, c = 0.38, q = new THREE.Shape(); q.moveTo(w - c, -0.02); q.lineTo(w, c - 0.02); q.lineTo(w - c + 0.07, c - 0.02); q.quadraticCurveTo(w - c, c - 0.02, w - c, c - 0.09); q.closePath(); return new THREE.ExtrudeGeometry(q, { depth: 0.04, bevelEnabled: false }); };
  useTick(({ clock }) => { const k = clock.elapsedTime % 3.7; eyes.current.scale.y = k < 0.14 ? 0.12 : 1; });
  return (
    <group {...p}>
      <Bake k="chef">
        <mesh geometry={geo('chefp', page)} material={white} position-z={-0.13} castShadow receiveShadow /><mesh geometry={geo('cheff', fold)} material={mat('#aebdff', { r: 0.6 })} position-z={0.165} />
        <Ring a={[0.21, 0.034]} m={ink} arc={Math.PI * 0.72} rotation-z={Math.PI * 1.14} position={[0, 1.0, 0.18]} still />{[-1, 1].map((k) => <Ball key={k} a={0.034} m={ink} n={12} position={[k * 0.190, 0.911, 0.18]} still />)}
        <Box a={[0.84, 0.37, 0.07]} rd={0.09} m={amber} position={[-0.17, 0.42, 0.18]} still /><mesh geometry={geo('cheft', () => new THREE.PlaneGeometry(0.7, 0.3))} material={tag} position={[-0.17, 0.42, 0.218]} />
      </Bake>
      <group ref={eyes} position={[0, 1.12, 0.18]}><Bake k="chefe">{[-0.27, 0.27].map((x) => <Ball key={x} a={0.07} m={ink} n={18} position-x={x} still />)}</Bake></group>
      <group ref={hat} position={[0, 1.56, 0]}><Bake k="chefh">
        <Cyl a={[0.5, 0.5, 0.24]} m={amber} position-y={0.12} /><Cyl a={[0.55, 0.46, 0.56]} m={white} position-y={0.48} />
        <Ball a={0.4} m={white} position={[0, 0.98, 0]} /><Ball a={0.33} m={white} position={[-0.38, 0.84, 0.02]} /><Ball a={0.33} m={white} position={[0.38, 0.84, 0.02]} /><Ball a={0.3} m={white} position={[0, 0.84, 0.28]} /><Ball a={0.3} m={white} position={[0, 0.84, -0.26]} />
        {[-0.2, 0, 0.2].map((x) => <Cyl key={x} a={[0.025, 0.025, 0.3]} n={8} m={mat('#c7d2fe', { r: 0.6 })} position={[x, 0.45, Math.sqrt(0.26 - x * x)]} still />)}
      </Bake></group>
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

/* the big wallet, nose towards +x */
export function Whale(p: G) {
  const b = mat('#2f6bff', { r: 0.4 }), w = mat('#dbe9ff', { r: 0.6 }), ink = mat('#101a4a');
  return <group {...p}><Bake k="whale"><Ball a={0.5} m={b} scale={[1.35, 0.92, 0.95]} /><Ball a={0.47} m={w} scale={[1.28, 0.72, 0.9]} position={[0.06, -0.13, 0]} still /><mesh geometry={geo('wtail', () => new THREE.ConeGeometry(0.26, 0.75, 20))} material={b} position={[-0.75, 0.12, 0]} rotation-z={1.2} castShadow />{[-1, 1].map((k) => <group key={k}><Ball a={0.2} m={b} n={18} scale={[1, 0.28, 1.35]} position={[-1.08, 0.34, k * 0.2]} rotation-x={k * 0.3} /><Ball a={0.1} m={mat('#ffffff')} n={14} position={[0.4, 0.13, k * 0.36]} still /><Ball a={0.055} m={ink} n={12} position={[0.44, 0.14, k * 0.42]} still /><Ball a={0.18} m={b} n={16} scale={[0.7, 0.25, 1.3]} position={[0.1, -0.3, k * 0.45]} rotation-x={k * 0.6} /></group>)}<Coin s={0.5} position={[0.1, 0.62, 0]} rotation={[Math.PI / 2, 0, 0]} /></Bake></group>;
}

export function Shield({ bad = false, ...p }: { bad?: boolean } & G) {
  const g = geo('shield', () => { const s = new THREE.Shape(); s.moveTo(0, 0.62); s.bezierCurveTo(0.2, 0.5, 0.38, 0.45, 0.54, 0.45); s.bezierCurveTo(0.56, -0.05, 0.4, -0.45, 0, -0.68); s.bezierCurveTo(-0.4, -0.45, -0.56, -0.05, -0.54, 0.45); s.bezierCurveTo(-0.38, 0.45, -0.2, 0.5, 0, 0.62); const e = new THREE.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 5, curveSegments: 20 }); e.center(); return e; });
  return <group {...p}><Bake k={`shield${bad}`}><mesh geometry={g} material={mat('#ffffff', { r: 0.3 })} castShadow /><mesh geometry={g} material={mat(bad ? '#f0323c' : '#2fd48a', { r: 0.35 })} scale={[0.78, 0.78, 0.9]} position-z={0.05} />{bad ? <><Box a={[0.12, 0.42, 0.08]} rd={0.05} m={mat('#fff')} position={[0, 0.1, 0.2]} still /><Ball a={0.075} m={mat('#fff')} n={16} position={[0, -0.24, 0.2]} still /></> : <group position={[-0.03, -0.1, 0.2]} rotation-z={0.8}><Box a={[0.09, 0.28, 0.08]} rd={0.035} m={mat('#fff')} position={[-0.17, 0.06, 0]} still /><Box a={[0.5, 0.09, 0.08]} rd={0.035} m={mat('#fff')} position={[0.04, -0.06, 0]} still /></group>}</Bake></group>;
}
export { Coin };
export const signTex = label;
