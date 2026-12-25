'use client';

import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { ThreeElements } from '@react-three/fiber';
import { Bake, Ball, Box, Coin, Cyl, Plane, Puck, Ring, geo, label, mat, starGeo, useTick } from '../world/kit';
import { Bottle, Chef, CricketBall, Drone, House, News, Planet, Shield, Tablet } from '../world/objects';

type S = Omit<ThreeElements['mesh'], 'args'> & { a: [number, number, number]; m: THREE.Material };
/* plain box for small parts, far fewer triangles than the rounded one */
export const Slab = ({ a: [w, h, d], m, ...p }: S) => <mesh geometry={geo(`sl${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d))} material={m} {...p} />;
const Win = ({ w, h, d, cols, rows, y = 0.7, gap = 0.95, c = '#ffe9a8' }: { w: number; h?: number; d: number; cols: number; rows: number; y?: number; gap?: number; c?: string }) => {
  const m = mat(c, { r: 0.25, e: 0.35 }), out: React.ReactNode[] = [], sx = w / cols, side = Math.max(1, Math.round((d / w) * cols)), sz = d / side;
  for (let r = 0; r < rows; r++) { for (let i = 0; i < cols; i++) out.push(<Slab key={`f${r}${i}`} a={[sx * 0.56, gap * 0.55, 0.06]} m={m} position={[-w / 2 + sx * (i + 0.5), y + r * gap, d / 2]} />); for (let i = 0; i < side; i++) for (const x of [-1, 1]) out.push(<Slab key={`s${r}${i}${x}`} a={[0.06, gap * 0.55, sz * 0.56]} m={m} position={[(x * w) / 2, y + r * gap, -d / 2 + sz * (i + 0.5)]} />); }
  return <>{out}</>;
};
const Door = ({ z, c = '#241a4d', w = 0.7, h = 1 }: { z: number; c?: string; w?: number; h?: number }) => <><Slab a={[w + 0.2, h + 0.1, 0.08]} m={mat('#ffffff', { r: 0.6 })} position={[0, (h + 0.1) / 2, z]} /><Slab a={[w, h, 0.12]} m={mat(c, { r: 0.4 })} position={[0, h / 2, z]} /></>;
const prism = (w: number, h: number, d: number) => geo(`pr${w},${h},${d}`, () => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 }); g.translate(0, 0, -d / 2); return g; });

function Bank() {
  const c = useRef<THREE.Group>(null!), white = mat('#ffffff', { r: 0.55 });
  useTick((_, dt) => { c.current.rotation.y += dt * 0.9; });
  return <><Bake k="c-bank"><Slab a={[5.2, 0.2, 4.4]} m={white} position-y={0.1} /><Slab a={[4.8, 0.2, 4]} m={mat('#d9f5ea', { r: 0.6 })} position-y={0.3} /><Box a={[4, 2, 2.8]} m={mat('#25c793', { r: 0.5 })} position={[0, 1.4, -0.4]} /><Door z={1.02} h={1.4} />{[-1.8, -1, 1, 1.8].map((x) => <Cyl key={x} a={[0.2, 0.24, 2]} n={18} m={white} position={[x, 1.4, 1.45]} />)}<Slab a={[4.7, 0.28, 4]} m={white} position={[0, 2.54, 0]} /><mesh geometry={prism(4.5, 1, 3.6)} material={mat('#8b6cff', { r: 0.5 })} position={[0, 2.7, 0]} /></Bake><group ref={c} position={[0, 4.5, 0.4]}><Coin s={1.7} c="#2ed3a0" d="#0a7f5f" sign="₮" rotation-x={Math.PI / 2} /></group></>;
}
function Stadium() {
  const b = useRef<THREE.Group>(null!);
  useTick(({ clock }) => { const t = (clock.elapsedTime * 0.7) % 1; b.current.position.set(-1.2 + t * 2.4, 0.5 + Math.sin(t * Math.PI) * 3.4, 0); b.current.rotation.z -= 0.12; });
  const stand = geo('stand', () => new THREE.LatheGeometry([[1.95, 0.25], [2.35, 0.7], [2.35, 0.95], [2.9, 1.5], [2.98, 1.5], [2.98, 0]].map(([x, y]) => new THREE.Vector2(x, y)), 56));
  return <><Bake k="c-stad"><mesh geometry={stand} material={mat('#3d7bff', { r: 0.6, side: THREE.DoubleSide })} /><Ring a={[2.96, 0.08]} m={mat('#ffffff')} rotation-x={Math.PI / 2} position-y={1.52} /><Puck a={[2, 0.24]} m={mat('#38d573', { r: 0.8 })} position-y={0.14} /><Slab a={[0.42, 0.02, 1.7]} m={mat('#eed79a', { r: 0.9 })} position-y={0.275} />{[-0.75, 0.75].map((z) => [-0.1, 0, 0.1].map((x) => <Cyl key={`${z}${x}`} a={[0.02, 0.02, 0.34]} n={6} m={mat('#fff')} position={[x, 0.44, z]} />))}{[[-2.4, -2.4], [2.4, -2.4], [-2.4, 2.4], [2.4, 2.4]].map(([x, z]) => <group key={`${x}${z}`} position={[x, 0, z]} rotation-y={Math.atan2(-x, -z)}><Cyl a={[0.06, 0.09, 3.4]} n={10} m={mat('#dfe6f5')} position-y={1.7} /><Slab a={[0.9, 0.5, 0.12]} m={mat('#fff6cf', { e: 0.9 })} position-y={3.5} /></group>)}</Bake><group ref={b}><CricketBall scale={1.1} /></group></>;
}
const Diner = () => <><Bake k="c-diner"><Box a={[4.4, 1.9, 3.6]} rd={0.16} m={mat('#eef0ff', { r: 0.6 })} position-y={0.95} /><Slab a={[4.6, 0.2, 3.8]} m={mat('#4f46e5')} position-y={1.95} />{[-1.8, -1.2, -0.6, 0, 0.6, 1.2, 1.8].map((x, i) => <Slab key={x} a={[0.6, 0.08, 0.95]} m={mat(i % 2 ? '#ffffff' : '#f59e0b', { r: 0.8 })} position={[x, 1.52, 2.1]} rotation-x={0.42} />)}<Slab a={[1.5, 0.8, 0.08]} m={mat('#fff3c4', { e: 0.6 })} position={[-1.1, 0.82, 1.82]} /><Slab a={[0.9, 1.2, 0.08]} m={mat('#4f46e5')} position={[1.05, 0.62, 1.82]} /></Bake><Chef position={[0, 2.02, 0]} scale={1.12} /></>;
function Arena() {
  const g = useRef<THREE.Group>(null!);
  useTick(({ clock }) => { g.current.rotation.y = clock.elapsedTime * 0.7; g.current.position.y = 3.5 + Math.sin(clock.elapsedTime * 2) * 0.2; });
  const neon = mat('#ff3d8f', { e: 1.1 }), blue = mat('#46f0ff', { e: 0.9 });
  return <><Bake k="c-arena"><Box a={[4.8, 1.9, 4.2]} rd={0.3} m={mat('#4a2297', { r: 0.4 })} position-y={0.95} /><Slab a={[4.86, 0.1, 4.26]} m={neon} position-y={0.5} /><Slab a={[4.86, 0.1, 4.26]} m={blue} position-y={1.5} /><Door z={2.12} c="#ff3d8f" w={1.1} h={1.15} /><Cyl a={[1.7, 1.9, 0.4]} m={mat('#2b1060')} position-y={2.05} /><Ring a={[1.5, 0.07]} m={neon} rotation-x={Math.PI / 2} position-y={2.27} /><Ring a={[0.8, 0.07]} m={blue} rotation-x={Math.PI / 2} position-y={2.27} /></Bake><group ref={g}><Drone position={[1.5, 0, 0]} scale={0.95} /><Drone position={[-1.5, 0.4, 0]} scale={0.95} rotation-y={Math.PI} /></group></>;
}
function Post() {
  const g = useRef<THREE.Group>(null!);
  useTick(({ clock }) => { g.current.rotation.y = -clock.elapsedTime * 0.8; });
  return <><Bake k="c-post"><Box a={[4.6, 2, 3.4]} m={mat('#ffffff', { r: 0.55 })} position-y={1} /><Win w={4.6} d={3.4} cols={5} rows={1} y={1.35} c="#7db7ff" /><Door z={1.72} c="#1470e8" w={0.9} h={1.2} /><Box a={[4.9, 0.36, 3.7]} m={mat('#2f86ff')} position-y={2.15} /><Cyl a={[0.35, 0.5, 0.7]} m={mat('#fff')} position-y={2.65} /><Ring a={[1.05, 0.17]} m={mat('#ffc53a', { r: 0.3, m: 0.4 })} position-y={4} /><Slab a={[0.9, 0.62, 0.1]} m={mat('#ff5a8a')} position={[-1.6, 2.75, 1]} /><Slab a={[0.9, 0.62, 0.1]} m={mat('#2fe09a')} position={[1.6, 2.75, 1]} /></Bake><group ref={g} position-y={4}>{[0, 1, 2, 3].map((i) => <group key={i} rotation-y={(i * Math.PI) / 2}><Plane position={[0, Math.sin(i * 2) * 0.4, 1.9]} scale={1.25} /></group>)}</group></>;
}
function Dome() {
  const p = useRef<THREE.Group>(null!);
  useTick(({ clock }, dt) => { p.current.rotation.y += dt * 0.6; p.current.position.y = 4.5 + Math.sin(clock.elapsedTime * 1.3) * 0.15; });
  return <><Bake k="c-dome"><Cyl a={[2.2, 2.35, 1.6]} m={mat('#f3ecff', { r: 0.6 })} position-y={0.8} />{Array.from({ length: 9 }, (_, i) => { const a = -1.4 + i * 0.35; return <Slab key={i} a={[0.4, 0.7, 0.1]} m={mat('#ffd98a', { e: 0.5 })} position={[Math.sin(a) * 2.27, 0.95, Math.cos(a) * 2.27]} rotation-y={a} />; })}<Ring a={[2.24, 0.1]} m={mat('#ffc53a', { r: 0.3, m: 0.4 })} rotation-x={Math.PI / 2} position-y={1.62} /><mesh geometry={geo('dome', () => new THREE.SphereGeometry(2.15, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2))} material={mat('#6d4be0', { r: 0.35 })} position-y={1.6} /><mesh geometry={geo('slit', () => new THREE.SphereGeometry(2.19, 10, 20, Math.PI / 2 - 0.2, 0.4, 0.05, 1.2))} material={mat('#1b1145')} position-y={1.6} /></Bake><group ref={p}><Planet s={2} /></group></>;
}
const Perfume = () => <><Bake k="c-shop"><Box a={[4.4, 1.9, 3.4]} m={mat('#fff1e2', { r: 0.6 })} position-y={0.95} /><Slab a={[1.3, 1, 0.1]} m={mat('#ffb074', { e: 0.4 })} position={[-1.35, 0.9, 1.71]} /><Slab a={[1.3, 1, 0.1]} m={mat('#ffb074', { e: 0.4 })} position={[1.35, 0.9, 1.71]} /><Door z={1.72} c="#7a2d10" />{Array.from({ length: 8 }, (_, i) => <Slab key={i} a={[0.57, 0.1, 0.95]} m={mat(i % 2 ? '#ffffff' : '#ff7a3d', { r: 0.7 })} position={[-2 + i * 0.57, 1.72, 2.05]} rotation-x={0.4} />)}<Slab a={[4.6, 0.2, 3.6]} m={mat('#e9b85a', { r: 0.3, m: 0.5 })} position-y={1.98} /></Bake><Bottle position={[0, 3.55, -0.2]} scale={2.1} /></>;
function Police() {
  const g = useRef<THREE.Group>(null!), a = useRef<THREE.Group>(null!), b = useRef<THREE.Group>(null!);
  useTick(({ clock }) => { const t = clock.elapsedTime; g.current.rotation.y = Math.sin(t * 0.8) * 0.5; const on = Math.floor(t * 3) % 2; a.current.scale.setScalar(on ? 1.25 : 0.9); b.current.scale.setScalar(on ? 0.9 : 1.25); });
  return <><Bake k="c-pol"><Box a={[4.8, 2.2, 3.4]} m={mat('#ffffff', { r: 0.55 })} position-y={1.1} /><Slab a={[4.86, 0.5, 3.46]} m={mat('#2b59e8')} position-y={0.55} /><Win w={4.8} d={3.4} cols={5} rows={1} y={1.45} c="#9fd0ff" /><Door z={1.75} c="#17286b" w={1} h={1.25} /><Slab a={[5, 0.2, 3.6]} m={mat('#17286b')} position-y={2.28} /></Bake><group ref={g} position={[0, 3.7, 0]}><Shield scale={1.75} /></group><group ref={a} position={[-1.9, 2.6, 1]}><Ball a={0.26} m={mat('#ff3b4e', { e: 1.1 })} /></group><group ref={b} position={[1.9, 2.6, 1]}><Ball a={0.26} m={mat('#3b8bff', { e: 1.1 })} /></group></>;
}
function TaxOffice() {
  const c = useRef<THREE.Group>(null!);
  useTick((_, dt) => { c.current.rotation.y += dt * 0.7; });
  return <><Bake k="c-tax"><Box a={[2.8, 3.3, 2.6]} m={mat('#ffffff', { r: 0.55 })} position={[-0.8, 1.65, -0.2]} /><group position={[-0.8, 0, -0.2]}><Win w={2.8} d={2.6} cols={3} rows={3} y={0.75} c="#5fd6a0" /></group><Slab a={[3, 0.2, 2.8]} m={mat('#1d9c66')} position={[-0.8, 3.4, -0.2]} />{Array.from({ length: 9 }, (_, i) => <Slab key={i} a={[1.3, 0.17, 1.7]} m={mat(i % 3 === 1 ? '#ffd98a' : '#fdfbf4', { r: 0.9 })} position={[1.65, 0.1 + i * 0.18, 0.5]} rotation-y={Math.sin(i * 2.3) * 0.16} />)}</Bake><group ref={c} position={[-0.8, 4.4, -0.2]}><Coin s={1.6} sign="%" rotation-x={Math.PI / 2} /></group></>;
}
function Glass() {
  const t = useRef<THREE.Group>(null!);
  useTick(({ clock }) => { const s = clock.elapsedTime; t.current.position.y = 2.95 + Math.sin(s * 1.6) * 0.08; t.current.rotation.set(Math.sin(s) * 0.16, s * 0.4, 0.2); });
  return <><Bake k="c-glass"><Puck a={[2.4, 0.4]} m={mat('#ffffff')} position-y={0.2} /><Cyl a={[1.42, 1.2, 2.5]} m={mat('#ff9a2e', { r: 0.2, e: 0.25 })} position-y={1.7} />{Array.from({ length: 16 }, (_, i) => <Ball key={i} a={0.07 + (i % 3) * 0.035} n={10} m={mat('#fff3c9', { e: 0.3 })} position={[Math.sin(i * 2.4) * 1.37, 0.9 + ((i * 0.37) % 2), Math.cos(i * 2.4) * 1.37]} />)}</Bake><mesh geometry={geo('gl', () => new THREE.CylinderGeometry(1.62, 1.32, 3.5, 48, 1, true))} material={mat('#e8f7ff', { r: 0.05, o: 0.3, side: THREE.DoubleSide })} position-y={2.1} /><group ref={t}><Tablet s={2.6} /></group></>;
}
function Clean() {
  const g = useRef<THREE.Group>(null!), m = mat('#ffe25e', { e: 0.5 });
  useTick(({ clock }) => g.current.children.forEach((x, i) => { const s = 0.5 + Math.abs(Math.sin(clock.elapsedTime * 1.6 + i * 1.3)) * 1.1; x.scale.setScalar(s); x.rotation.z = clock.elapsedTime * 0.8; }));
  return <><House scale={2.15} /><group ref={g}>{[[-2.2, 3.3, 0.6], [2.2, 2.7, 1], [0.2, 4.4, 0.6], [-1.6, 1.3, 2.2]].map((p, i) => <mesh key={i} geometry={starGeo(0.34, 0.1, 4, 0.06)} material={m} position={p as any} />)}</group></>;
}
function Press() {
  const g = useRef<THREE.Group>(null!);
  useTick((_, dt) => { g.current.rotation.x += dt * 1.6; });
  return <><Bake k="c-press"><Box a={[4.8, 2, 3.4]} m={mat('#ff8a70', { r: 0.55 })} position-y={1} /><Win w={4.8} d={3.4} cols={5} rows={1} y={1.3} /><Door z={1.72} c="#5a160b" w={1.1} h={1.2} /><Slab a={[5, 0.2, 3.6]} m={mat('#5a160b')} position-y={2.08} />{[-1.9, -1.1].map((x) => <group key={x} position={[x, 0, -1]}><Cyl a={[0.24, 0.3, 2.2]} n={20} m={mat('#ffffff')} position-y={3.1} /><Cyl a={[0.26, 0.26, 0.3]} n={20} m={mat('#ff3d2e')} position-y={3.8} /></group>)}<Slab a={[0.16, 0.9, 0.3]} m={mat('#17181d')} position={[-0.55, 2.6, 0.5]} /><Slab a={[0.16, 0.9, 0.3]} m={mat('#17181d')} position={[2.15, 2.6, 0.5]} /></Bake><group ref={g} position={[0.8, 3, 0.5]}><News s={2.6} /></group></>;
}

export const BUILD: Record<string, React.ComponentType> = { cryptora: Bank, bouncer: Stadium, unpass: Diner, laserblitz: Arena, autoforward: Post, jyotara: Dome, sillage: Perfume, rugguard: Police, cryptotax: TaxOffice, dewra: Glass, shine: Clean, autopost: Press };

export function Sign({ text, bg, ink }: { text: string; bg: string; ink: string }) {
  const m = useMemo(() => mat('#ffffff', { r: 0.6, map: label(text, 768, 128, 84, ink, bg) }), [text, bg, ink]);
  return <group position={[0, 0.55, 3]} rotation-x={-0.42}><Slab a={[4.3, 0.84, 0.12]} m={mat('#ffffff', { r: 0.6 })} castShadow /><mesh geometry={geo('sg', () => new THREE.PlaneGeometry(4.15, 0.69))} material={m} position-z={0.065} /></group>;
}

export function Car({ c, top = '#ffffff' }: { c: string; top?: string }) {
  const tyre = mat('#1b1730', { r: 0.8 });
  return <Bake k={`car${c}${top}`}><Box a={[1, 0.42, 1.8]} rd={0.16} m={mat(c, { r: 0.3 })} position-y={0.46} /><Box a={[0.86, 0.42, 0.95]} rd={0.14} m={mat(top, { r: 0.35 })} position={[0, 0.82, -0.12]} /><Slab a={[0.74, 0.24, 0.98]} m={mat('#223', { r: 0.15 })} position={[0, 0.82, -0.12]} /><Slab a={[0.88, 0.24, 0.7]} m={mat('#223', { r: 0.15 })} position={[0, 0.82, -0.12]} />{[-0.32, 0.32].map((x) => <group key={x}><Slab a={[0.22, 0.12, 0.05]} m={mat('#fff4c4', { e: 1 })} position={[x, 0.5, 0.9]} /><Slab a={[0.2, 0.1, 0.05]} m={mat('#ff3b4e', { e: 0.8 })} position={[x, 0.5, -0.9]} /></group>)}{[[-0.5, 0.55], [0.5, 0.55], [-0.5, -0.55], [0.5, -0.55]].map(([x, z]) => <Cyl key={`${x}${z}`} a={[0.24, 0.24, 0.2]} n={18} m={tyre} rotation-z={Math.PI / 2} position={[x, 0.24, z]} />)}</Bake>;
}
