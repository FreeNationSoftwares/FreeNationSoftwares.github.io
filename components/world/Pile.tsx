'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { Live, Coin, Plane, geo, hash, mat, starGeo } from './kit';
import { Bat, Chef, Bottle, CricketBall, Drone, House, News, Planet, Shield, Tablet } from './objects';

/* every product as one toy: [what to draw, half size of its physics box (one number = ball)] */
type Toy = [() => React.ReactNode, number | [number, number, number]];
const TOYS: Toy[] = [
  [() => <Chef position-y={-0.86} scale={0.7} />, [0.52, 0.88, 0.34]],
  [() => <CricketBall scale={1.35} />, 0.41],
  [() => <Drone scale={0.95} />, [0.72, 0.3, 0.42]],
  [() => <Planet s={1.2} />, 0.46],
  [() => <House position-y={-0.55} scale={0.6} />, [0.5, 0.52, 0.36]],
  [() => <Coin s={1.25} sign="₮" c="#2fd9a0" d="#075e45" />, [0.52, 0.1, 0.52]],
  [() => <Bottle scale={0.68} position-y={-0.12} />, [0.4, 0.56, 0.27]],
  [() => <Shield scale={0.95} />, [0.5, 0.6, 0.16]],
  [() => <Plane c="#7cc4ff" scale={1.35} />, [0.5, 0.16, 0.34]],
  [() => <Tablet s={1.35} />, [0.42, 0.14, 0.42]],
  [() => <News s={1.1} />, [0.52, 0.18, 0.18]],
  [() => <mesh geometry={starGeo(0.46, 0.22, 5, 0.14)} material={mat('#ffc53a', { r: 0.3, m: 0.3 })} castShadow />, [0.36, 0.36, 0.12]],
  [() => <Bat position-y={-0.62} scale={0.68} />, [0.17, 0.62, 0.1]],
  [() => <Coin s={1.25} />, [0.52, 0.1, 0.52]],
  [() => <Coin s={1.1} sign="$" c="#ff6a8a" d="#8c0f34" />, [0.46, 0.1, 0.46]],
  [() => <CricketBall scale={1.1} />, 0.34],
  [() => <Planet s={0.95} c="#8f7bff" ring="#ffd1f0" />, 0.38],
  [() => <Drone scale={0.72} />, [0.54, 0.24, 0.32]],
  [() => <Chef position-y={-0.62} scale={0.5} />, [0.38, 0.64, 0.24]],
  [() => <Plane c="#ffffff" scale={1.15} />, [0.44, 0.14, 0.3]],
  [() => <Tablet s={1.1} />, [0.36, 0.12, 0.36]],
  [() => <Coin s={1.15} sign="M" c="#ffffff" d="#6a5cff" />, [0.48, 0.1, 0.48]],
];

/* a big window gets some toys twice */
const PICK = (n: number) => Array.from({ length: n }, (_, i) => TOYS[i % TOYS.length]);

/* `live` is false while the hero is off screen, and the simulation sleeps */
export default function Pile({ live, count, scale, drop }: { live: React.RefObject<boolean>; count: number; scale: number; drop: React.RefObject<number> }) {
  const { camera, size } = useThree();
  const g = useRef<(THREE.Group | null)[]>([]), root = useRef<THREE.Group>(null!), dropped = useRef(0);
  const vis = useMemo(() => { const c = camera as THREE.PerspectiveCamera, h = (2 * 12 * Math.tan((c.fov * Math.PI) / 360)) / scale; return { h, w: h * (size.width / size.height) }; }, [camera, size, scale]);
  // the canvas also covers the strip behind a phone's address bar; the pile should stand above it
  const under = useMemo(() => Math.max(0, (size.height - innerHeight) / size.height) * vis.h, [size, vis]);
  const sim = useMemo(() => {
    const w = new CANNON.World({ gravity: new CANNON.Vec3(0, -13, 0) }); w.allowSleep = true; w.defaultContactMaterial.friction = 0.35; w.defaultContactMaterial.restitution = 0.32; (w.solver as CANNON.GSSolver).iterations = 8;
    const wall = (x: number, y: number, z: number, rx: number, ry: number) => { const b = new CANNON.Body({ type: CANNON.Body.STATIC, shape: new CANNON.Plane() }); b.position.set(x, y, z); b.quaternion.setFromEuler(rx, ry, 0); w.addBody(b); };
    const X = vis.w / 2, floor = -vis.h / 2 + 0.3 + under; wall(0, floor, 0, -Math.PI / 2, 0); wall(-X, 0, 0, 0, Math.PI / 2); wall(X, 0, 0, 0, -Math.PI / 2); wall(0, 0, -1.15, 0, 0); wall(0, 0, 1.15, 0, Math.PI);
    const bodies = PICK(count).map(([, s], i) => {
      const shape = typeof s === 'number' ? new CANNON.Sphere(s) : new CANNON.Box(new CANNON.Vec3(...s));
      const b = new CANNON.Body({ mass: 1, shape, linearDamping: 0.12, angularDamping: 0.22, sleepSpeedLimit: 0.18, sleepTimeLimit: 0.6 });
      b.position.set((hash(i + 3) - 0.5) * vis.w * 0.78, vis.h / 2 + 0.8 + i * 0.4, (hash(i + 30) - 0.5) * 1.2); b.quaternion.setFromEuler(hash(i) * 6, hash(i + 7) * 6, hash(i + 13) * 6); b.angularVelocity.set(hash(i) * 5 - 2.5, 2, hash(i + 4) * 5 - 2.5); w.addBody(b); return b;
    });
    const hand = new CANNON.Body({ type: CANNON.Body.KINEMATIC, shape: new CANNON.Sphere(0.55) }); hand.position.set(0, 50, 0); w.addBody(hand);
    return { w, bodies, hand };
  }, [vis, count, under]);
  useEffect(() => {
    const at = (e: PointerEvent) => new CANNON.Vec3(((e.clientX / innerWidth) - 0.5) * vis.w, -((e.clientY / innerHeight) - 0.5) * vis.h, 0);
    let last = 0, idle = 0;
    const move = (e: PointerEvent) => {
      if (!live.current || e.pointerType === 'touch' && !e.isPrimary) return;
      const p = at(e), now = performance.now(), dt = Math.max(0.012, Math.min(0.06, (now - last) / 1000)), h = sim.hand; last = now;
      if (h.position.y < 40) h.velocity.set(Math.max(-9, Math.min(9, (p.x - h.position.x) / dt)), Math.max(-9, Math.min(9, (p.y - h.position.y) / dt)), 0);
      h.position.copy(p); sim.bodies.forEach((b) => { if (b.position.distanceTo(p) < 1.6) b.wakeUp(); }); clearTimeout(idle); idle = window.setTimeout(() => { h.position.set(0, 50, 0); h.velocity.setZero(); }, 140);
    };
    const pop = (e: PointerEvent) => {
      if (!live.current || (e.target as HTMLElement).closest?.('a, button, input')) return;
      const p = at(e); sim.bodies.forEach((b) => { const d = b.position.vsub(p), l = d.length(); if (l < 2.6) { const k = (2.6 - l) * 4.2; b.wakeUp(); b.velocity.vadd(new CANNON.Vec3((d.x / (l + 0.2)) * k, Math.abs(d.y / (l + 0.2)) * k * 0.7 + 4.5, d.z), b.velocity); b.angularVelocity.set(d.y * 6, d.x * 4, -d.x * 6); } });
    };
    addEventListener('pointermove', move, { passive: true }); addEventListener('click', pop as any); return () => { removeEventListener('pointermove', move); removeEventListener('click', pop as any); clearTimeout(idle); };
  }, [sim, vis, live]);
  useFrame((_, dt) => {
    if (!live.current) return;
    if (drop.current !== dropped.current) { dropped.current = drop.current; sim.bodies.forEach((b, i) => { b.wakeUp(); b.position.set((hash(i + 3) - 0.5) * vis.w * 0.78, vis.h / 2 + 0.8 + i * 0.4, (hash(i + 30) - 0.5) * 1.2); b.velocity.setZero(); }); }
    sim.w.step(1 / 60, Math.min(dt, 0.05), 3);
    sim.bodies.forEach((b, i) => { const o = g.current[i]; if (!o) return; if (b.position.y < -vis.h) { b.position.set(0, vis.h / 2 + 1, 0); b.velocity.setZero(); } o.position.copy(b.position as any); o.quaternion.copy(b.quaternion as any); });
  });
  return <Live.Provider value={live}><group ref={root}>{PICK(count).map(([T], i) => <group key={i} ref={(x) => { g.current[i] = x; }} position-y={99}>{T()}</group>)}<mesh geometry={geo('hfloor', () => new THREE.PlaneGeometry(40, 8))} rotation-x={-Math.PI / 2} position={[0, -vis.h / 2 + 0.28 + under, 0]} receiveShadow><shadowMaterial opacity={0.3} /></mesh></group></Live.Provider>;
}
