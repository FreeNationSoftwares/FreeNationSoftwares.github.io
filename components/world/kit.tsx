'use client';

import { createContext, useContext, useLayoutEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { useFrame, type RenderCallback, type ThreeElements } from '@react-three/fiber';

/* shared materials and shapes. Everything on the site is built from these few pieces. */
export type Act = { t: number }; // seconds since the world's button was pressed, 999 = idle
export type WorldProps = { act: React.RefObject<Act> };

export const c01 = (v: number) => Math.min(1, Math.max(0, v));
export const seg = (t: number, a: number, b: number) => c01((t - a) / (b - a));
export const soft = (t: number) => t * t * (3 - 2 * t);
export const outBack = (t: number) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
export const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

/* worlds that are off screen stay loaded but do no work */
export const Live = createContext<React.RefObject<boolean>>({ current: true });
export function useTick(f: RenderCallback) { const on = useContext(Live); useFrame((s, dt, x) => { if (on.current) f(s, dt, x); }); }

/* Draws everything inside as one mesh per material. Only for parts that never move against each other.
   `k` names the result, so copies share it. */
type Part = { g: THREE.BufferGeometry; m: THREE.Material };
const baked = new Map<string, Part[]>();
export function Bake({ k, children, ...p }: { k: string; children: React.ReactNode } & ThreeElements['group']) {
  const ref = useRef<THREE.Group>(null!), [parts, setParts] = useState(() => baked.get(k));
  useLayoutEffect(() => {
    if (parts) return;
    if (!baked.has(k)) {
      const by = new Map<THREE.Material, THREE.BufferGeometry[]>();
      const walk = (o: THREE.Object3D, M: THREE.Matrix4) => o.children.forEach((c) => {
        c.updateMatrix(); const W = M.clone().multiply(c.matrix), q = c as THREE.Mesh;
        if (q.isMesh) {
          const g = new THREE.BufferGeometry(), n = q.geometry.attributes.position.count; g.setAttribute('position', q.geometry.attributes.position.clone()); g.setAttribute('normal', q.geometry.attributes.normal.clone()); g.setAttribute('uv', q.geometry.attributes.uv?.clone() ?? new THREE.Float32BufferAttribute(new Float32Array(n * 2), 2));
          g.setIndex(q.geometry.index ? q.geometry.index.clone() : Array.from({ length: n }, (_, i) => i)); g.applyMatrix4(W); const m = q.material as THREE.Material; by.set(m, [...(by.get(m) ?? []), g]);
        }
        walk(c, W);
      });
      walk(ref.current, new THREE.Matrix4()); baked.set(k, [...by].map(([m, l]) => ({ m, g: l.length > 1 ? mergeGeometries(l)! : l[0] })));
    }
    setParts(baked.get(k));
  }, [k, parts]);
  return <group ref={ref} {...p}>{parts ? parts.map((x, i) => <mesh key={i} geometry={x.g} material={x.m} castShadow={!x.m.transparent} receiveShadow />) : children}</group>;
}

type MO = { r?: number; m?: number; e?: number; o?: number; side?: THREE.Side; map?: THREE.Texture; flat?: boolean };
const mats = new Map<string, THREE.MeshStandardMaterial>();
/* colour, roughness, metalness, glow, opacity */
export function mat(c: string, { r = 0.42, m = 0, e = 0, o = 1, side = THREE.FrontSide, map, flat = false }: MO = {}) {
  const k = [c, r, m, e, o, side, map?.uuid ?? '', flat].join('|');
  let x = mats.get(k);
  if (!x) { x = new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, emissive: e ? c : '#000', emissiveIntensity: e, transparent: o < 1, opacity: o, depthWrite: o === 1, side, map: map ?? null, flatShading: flat }); mats.set(k, x); }
  return x;
}
const geos = new Map<string, THREE.BufferGeometry>();
export function geo<T extends THREE.BufferGeometry>(k: string, f: () => T): T { let g = geos.get(k); if (!g) { g = f(); geos.set(k, g); } return g as T; }

type P = Omit<ThreeElements['mesh'], 'args'> & { m: THREE.Material | THREE.Material[]; still?: boolean };
export const Box = ({ a: [w, h, d], rd = 0.06, m, still, ...p }: P & { a: [number, number, number]; rd?: number }) =>
  <mesh geometry={geo(`b${w},${h},${d},${rd}`, () => new RoundedBoxGeometry(w, h, d, 4, Math.min(rd, w / 2.01, h / 2.01, d / 2.01)))} material={m} castShadow={!still} receiveShadow {...p} />;
export const Cyl = ({ a: [t, b, h], n = 48, m, still, ...p }: P & { a: [number, number, number]; n?: number }) =>
  <mesh geometry={geo(`c${t},${b},${h},${n}`, () => new THREE.CylinderGeometry(t, b, h, n))} material={m} castShadow={!still} receiveShadow {...p} />;
export const Ball = ({ a, m, still, n = 32, ...p }: P & { a: number; n?: number }) =>
  <mesh geometry={geo(`s${a},${n}`, () => new THREE.SphereGeometry(a, n, Math.round(n * 0.7)))} material={m} castShadow={!still} receiveShadow {...p} />;
export const Ring = ({ a: [R, t], m, still, arc = Math.PI * 2, ...p }: P & { a: [number, number]; arc?: number }) =>
  <mesh geometry={geo(`t${R},${t},${arc}`, () => new THREE.TorusGeometry(R, t, 14, 64, arc))} material={m} castShadow={!still} receiveShadow {...p} />;

/* a disc with a soft, rounded rim: coins, islands, tablets */
export function puck(R: number, h: number, b = 0.05) {
  return geo(`p${R},${h},${b}`, () => { const pts: THREE.Vector2[] = [new THREE.Vector2(0, -h / 2)]; for (let i = 0; i <= 6; i++) { const a = (-90 + i * 15) * (Math.PI / 180); pts.push(new THREE.Vector2(R - b + Math.cos(a) * b, -h / 2 + b + Math.sin(a) * b)); } for (let i = 0; i <= 6; i++) { const a = (i * 15) * (Math.PI / 180); pts.push(new THREE.Vector2(R - b + Math.cos(a) * b, h / 2 - b + Math.sin(a) * b)); } pts.push(new THREE.Vector2(0, h / 2)); return new THREE.LatheGeometry(pts, 72); });
}
export const Puck = ({ a: [R, h], bv = 0.05, m, still, ...p }: P & { a: [number, number]; bv?: number }) => <mesh geometry={puck(R, h, bv)} material={m} castShadow={!still} receiveShadow {...p} />;

export function paint(w: number, h: number, f: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!; f(g);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const FONT = '"Gabarito Variable", system-ui, sans-serif';
export const label = (s: string, w: number, h: number, size: number, ink: string, bg?: string) => paint(w, h, (g) => { if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); } g.fillStyle = ink; g.font = `800 ${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, w / 2, h / 2 + size * 0.04); });

/* a coin with a raised rim and a symbol on both faces */
export function Coin({ s = 1, c = '#ffc53a', d = '#c97f0a', sign = 'F', ...p }: { s?: number; c?: string; d?: string; sign?: string } & ThreeElements['group']) {
  const face = useMemo(() => mat('#ffffff', { r: 0.3, m: 0.35, map: label(sign, 256, 256, 170, d, c) }), [sign, c, d]);
  const body = mat(c, { r: 0.26, m: 0.45 });
  return (
    <group {...p}><Bake k={`coin${c}${d}${sign}`} scale={s}>
      <Puck a={[0.5, 0.13]} bv={0.03} m={body} />
      <Ring a={[0.42, 0.028]} m={body} rotation-x={Math.PI / 2} position-y={0.066} still /><Ring a={[0.42, 0.028]} m={body} rotation-x={Math.PI / 2} position-y={-0.066} still />
      <mesh geometry={geo('coinface', () => new THREE.CircleGeometry(0.4, 48))} material={face} rotation-x={-Math.PI / 2} position-y={0.068} receiveShadow />
      <mesh geometry={geo('coinface', () => new THREE.CircleGeometry(0.4, 48))} material={face} rotation-x={Math.PI / 2} position-y={-0.068} />
    </Bake></group>
  );
}

export const Island = ({ c, side, R = 2 }: { c: string; side: string; R?: number }) => <Bake k={`isl${c}${R}`}><Puck a={[R, 0.24]} bv={0.09} m={mat(c, { r: 0.7 })} position-y={-0.12} /><Puck a={[R * 0.94, 0.3]} bv={0.12} m={mat(side, { r: 0.75 })} position-y={-0.36} /></Bake>;

/* a folded paper plane, nose towards +x */
export const planeGeo = () => geo('plane', () => {
  const n = [0.5, 0, 0], l = [-0.4, 0.1, 0.34], r = [-0.4, 0.1, -0.34], a = [-0.36, 0.03, 0.05], b = [-0.36, 0.03, -0.05], k = [-0.3, -0.2, 0], g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([...n, ...l, ...a, ...n, ...b, ...r, ...n, ...a, ...k, ...n, ...k, ...b], 3)); g.computeVertexNormals(); return g;
});
export const Plane = ({ c = '#ffffff', ...p }: { c?: string } & Omit<ThreeElements['mesh'], 'args'>) => <mesh geometry={planeGeo()} material={mat(c, { r: 0.6, side: THREE.DoubleSide, flat: true })} castShadow {...p} />;

export const starGeo = (R = 0.3, r = 0.13, n = 5, d = 0.08) => geo(`star${R},${r},${n},${d}`, () => {
  const s = new THREE.Shape(); for (let i = 0; i < n * 2; i++) { const a = (i / n) * Math.PI + Math.PI / 2, q = i % 2 ? r : R; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.04, bevelSegments: 4 }); g.center(); return g;
});
