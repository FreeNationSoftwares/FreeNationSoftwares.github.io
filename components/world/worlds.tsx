'use client';

import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Bake, useTick, Ball, Box, Coin, Cyl, Island, Plane, Puck, Ring, c01, geo, hash, label, mat, outBack, paint, planeGeo, seg, soft, starGeo, type WorldProps } from './kit';
import { Chef, Bat, Bottle, CricketBall, Drone, House, Planet, Shield, Tablet, Whale, newsTex, wedge } from './objects';

import { aim, chartTex, kundli, priced, sheets, statsTex, tarot, tube, zodiac } from './prints';

/* counts the presses, so a trick can have a different ending each time */
const useTurn = (act: WorldProps['act']) => { const n = useRef(-1), was = useRef(999); return () => { const a = act.current!.t; if (a < was.current - 0.5) n.current++; was.current = a; return Math.max(0, n.current); }; };

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const O = new THREE.Object3D();

/* ---------- Cryptora: a card terminal that takes coins */
/* every press pays with another coin: [sign, words on the screen, colour, dark colour] */
const PAY = [['₮', '250 USDT', '#2fd9a0', '#075e45'], ['$', '250 USDC', '#3f8cff', '#0c3a8c'], ['₿', 'Pay in BTC', '#ff9d2e', '#7a3d00'], ['Ξ', 'Pay in ETH', '#b9b2ff', '#3a2fa0']] as const;
function Cryptora({ act }: WorldProps) {
  const coin = useRef<THREE.Group>(null!), pile = useRef<(THREE.Group | null)[]>([]), term = useRef<THREE.Group>(null!), ok = useRef<THREE.Mesh>(null!), orb = useRef<THREE.Group>(null!), turn = useTurn(act), kind = useRef<(THREE.Group | null)[]>([]);
  const T = useMemo(() => {
    const qr = (what: string) => paint(256, 300, (g) => { g.fillStyle = '#12082e'; g.fillRect(0, 0, 256, 300); g.fillStyle = '#fff'; g.font = '800 40px "Gabarito Variable", sans-serif'; g.textAlign = 'center'; g.fillText(what, 128, 54); g.fillRect(48, 82, 160, 160); g.fillStyle = '#12082e'; for (let y = 0; y < 14; y++) for (let x = 0; x < 14; x++) if (hash(x * 13 + y * 7) > 0.5) g.fillRect(58 + x * 10, 92 + y * 10, 10, 10); [[58, 92], [168, 92], [58, 202]].forEach(([x, y]) => { g.fillStyle = '#12082e'; g.fillRect(x, y, 30, 30); g.fillStyle = '#fff'; g.fillRect(x + 5, y + 5, 20, 20); g.fillStyle = '#6b4dff'; g.fillRect(x + 9, y + 9, 12, 12); }); g.fillStyle = '#b9a9ff'; g.font = '600 22px "Geist Variable", sans-serif'; g.fillText('Send to pay', 128, 276); });
    const done = paint(256, 300, (g) => { g.fillStyle = '#19d48b'; g.fillRect(0, 0, 256, 300); g.strokeStyle = '#fff'; g.lineWidth = 26; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(72, 130); g.lineTo(112, 172); g.lineTo(188, 86); g.stroke(); g.fillStyle = '#fff'; g.font = '800 54px "Gabarito Variable", sans-serif'; g.textAlign = 'center'; g.fillText('Paid', 128, 254); });
    const flat = (map: THREE.Texture) => new THREE.MeshBasicMaterial({ map, toneMapped: false }); return { ask: PAY.map(([, w]) => flat(qr(w))), done: flat(done) };
  }, []);
  useTick((st) => {
    const a = act.current!.t, t = st.clock.elapsedTime, wait = a > 4.6, k = wait ? 0 : seg(a, 0.1, 0.95), paid = a > 1.05 && a < 4.6, c = (turn() + (wait && a < 900 ? 1 : 0)) % PAY.length;
    kind.current.forEach((g, i) => { if (g) g.visible = i === c; });
    const y = 2.55 + Math.sin(k * Math.PI) * 1.0 - k * 0.45;
    coin.current.position.set(THREE.MathUtils.lerp(1.55, 0, soft(k)), wait || a < 0.95 ? y + Math.sin(t * 1.6) * 0.05 * (1 - k) : 2.1 - seg(a, 0.95, 1.15) * 0.9, 0.05 * k - 0.2); coin.current.rotation.set(Math.PI / 2, 0, t * 0.9 * (1 - k) + k * 9.42); coin.current.scale.setScalar(a > 1.15 && a < 4.6 ? 0.0001 : a > 4.6 && a < 5.1 ? outBack(seg(a, 4.6, 5.1)) : 1);
    ok.current.material = paid ? T.done : T.ask[c];
    const hit = a > 1 && a < 1.6 ? Math.sin((a - 1) * 10.5) * (1.6 - a) : 0; term.current.position.y = -hit * 0.12; term.current.scale.set(1 + hit * 0.04, 1 - hit * 0.06, 1 + hit * 0.04);
    pile.current.forEach((g, i) => { if (!g) return; const q = i < 4 ? 1 : seg(a, 1.15 + (i - 4) * 0.12, 1.6 + (i - 4) * 0.12); g.visible = q > 0; g.position.y = 0.07 + i * 0.135 + (i < 4 ? 0 : (1 - q) ** 2 * 1.6); });
    orb.current.position.y = 1.5 + Math.sin(t * 0.8) * 0.08; orb.current.rotation.z = Math.sin(t * 0.3) * 0.5;
  });
  return (
    <group>
      <Island c="#17b98d" side="#0b7f60" />
      <group ref={term}><group position={[0, 0.02, -0.2]} rotation-x={-0.2}>
        <Bake k="term"><Box a={[1.5, 2.1, 0.62]} rd={0.2} m={mat('#3a1fb8', { r: 0.3 })} position-y={1.05} />
        <Box a={[1.24, 1.44, 0.08]} rd={0.09} m={mat('#160a3d', { r: 0.25 })} position={[0, 1.22, 0.3]} still />
        {[-0.36, 0, 0.36].map((x, i) => <Box key={x} a={[0.28, 0.17, 0.12]} rd={0.05} m={mat(['#ff5a6e', '#ffc53a', '#2fe09a'][i], { r: 0.35 })} position={[x, 0.27, 0.33]} />)}
        <Box a={[1.12, 0.1, 0.3]} rd={0.04} m={mat('#160a3d')} position={[0, 2.09, 0]} still /></Bake>
        <mesh ref={ok} geometry={geo('scr', () => new THREE.PlaneGeometry(1.08, 1.27))} material={T.ask[0]} position={[0, 1.22, 0.345]} />
      </group></group>
      <group ref={coin}>{PAY.map(([s, , c, d], i) => <group key={s} ref={(g) => { kind.current[i] = g; }} visible={!i}><Coin s={0.95} sign={s} c={c} d={d} /></group>)}</group>
      <group position={[-1.32, 0, 0.62]}>{Array.from({ length: 7 }, (_, i) => <group key={i} ref={(g) => { pile.current[i] = g; }} position-x={(hash(i) - 0.5) * 0.08}><Coin s={0.92} sign="₮" c="#2fd9a0" d="#075e45" rotation-y={i} /></group>)}</group>
      <group position={[1.3, 0, 0.75]}>{[0, 1, 2].map((i) => <Coin key={i} position={[(hash(i + 9) - 0.5) * 0.08, 0.07 + i * 0.135, 0]} s={0.92} sign="$" c="#3f8cff" d="#0c3a8c" />)}</group>
      <group ref={orb} position-y={1.4}>{[0, 2.1, 4.2].map((a, i) => <Coin key={a} s={0.42} sign={['₿', 'Ξ', '$'][i]} c={['#ff9d2e', '#b9b2ff', '#3f8cff'][i]} d={['#7a3d00', '#3a2fa0', '#0c3a8c'][i]} position={[Math.cos(a) * 1.95, Math.sin(a) * 0.5, Math.sin(a) * 0.5 - 1.5]} rotation={[1.3, a, 0.3]} />)}</group>
    </group>
  );
}

/* ---------- Bouncer: a pocket stadium */
function Bouncer({ act }: WorldProps) {
  const N = 330, crowd = useRef<THREE.InstancedMesh>(null!), ball = useRef<THREE.Group>(null!), bat = useRef<THREE.Group>(null!), board = useRef<THREE.Mesh>(null!), trail = useRef<(THREE.Mesh | null)[]>([]), wick = useRef<(THREE.Mesh | null)[]>([]), turn = useTurn(act);
  const S = useMemo(() => {
    const seats = Array.from({ length: N }, (_, i) => { const row = i % 5, a = -0.42 + (Math.floor(i / 5) / (N / 5)) * (Math.PI + 0.84); return { x: Math.cos(a) * (1.72 + row * 0.15), z: -Math.sin(a) * (1.5 + row * 0.15), y: 0.3 + row * 0.16, a }; });
    const grass = paint(512, 512, (g) => { for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#3fc15f' : '#34b053'; g.fillRect(0, (i * 512) / 12, 512, 43); } g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 4; g.beginPath(); g.ellipse(256, 256, 120, 135, 0, 0, 7); g.stroke(); });
    const b = (s: string, bg: string) => new THREE.MeshBasicMaterial({ map: label(s, 384, 192, s.length < 2 ? 190 : 92, '#fff', bg), toneMapped: false });
    return { seats, grass, off: b('IND 164', '#0a2a4d'), on: [b('SIX!', '#f03a5f'), b('FOUR!', '#2f7bff'), b('OUT!', '#ff8f2e')] };
  }, []);
  const cols = useMemo(() => ['#ff8f2e', '#2f7bff', '#ffffff', '#ffd23f', '#f03a5f', '#2f7bff', '#ff8f2e'].map((c) => new THREE.Color(c)), []);
  const init = useRef(false);
  useTick((st) => {
    const a = act.current!.t, t = st.clock.elapsedTime, joy = a > 0.75 && a < 4.2 ? 1 - seg(a, 3, 4.2) : 0, how = turn() % 3;
    const fly = (q: number): [number, number, number] => how === 0 ? [-q * 1.9, 0.6 + Math.sin(q * 2.6) * 2.4, 0.6 - q * 3.4] : [q * 1.5, 0.1 + Math.abs(Math.sin(q * 9)) * 0.4 * (1 - q), 0.6 - q * 1.15];
    if (!init.current) { S.seats.forEach((_, i) => crowd.current.setColorAt(i, cols[Math.floor(hash(i * 3) * 7)])); crowd.current.instanceColor!.needsUpdate = true; init.current = true; }
    S.seats.forEach((s, i) => { const w = Math.max(0, Math.sin(t * 1.4 - s.a * 2)) ** 6 * 0.07; O.position.set(s.x, s.y + 0.11 + w + joy * Math.abs(Math.sin(t * 8 + hash(i) * 6)) * 0.13, s.z); O.scale.setScalar(1); O.rotation.set(0, 0, 0); O.updateMatrix(); crowd.current.setMatrixAt(i, O.matrix); });
    crowd.current.instanceMatrix.needsUpdate = true;
    const f = seg(a, 0.1, 0.62), h = seg(a, 0.62, 2.3), sw = seg(a, 0.45, 0.72);
    if (a < 0.62) ball.current.position.set(0.02, 0.62 - Math.abs(Math.sin(f * Math.PI * 1.15)) * 0 + (1 - f) * 0.35 - Math.sin(f * 3.14) * 0.28, -0.95 + f * 1.55);
    else if (a < 2.4) { if (how === 2) ball.current.position.set(0.02 + h * 0.25, 0.3 + Math.abs(Math.sin(h * 7)) * 0.3 * (1 - h), 0.6 + h * 0.75); else ball.current.position.set(...fly(h)); }
    else ball.current.position.set(0.02, 0.98, -0.95);
    ball.current.scale.setScalar(a > 2.3 && a < 3 ? 0.0001 : 0.42); ball.current.rotation.x = -t * 6;
    bat.current.rotation.set(0.25 - soft(sw) * 2.1 + soft(seg(a, 1.2, 1.9)) * 1.85, -0.25, -0.35 + soft(sw) * 0.9 - soft(seg(a, 1.2, 1.9)) * 0.9);
    trail.current.forEach((m, i) => { if (!m) return; const q = c01(h - i * 0.028); m.visible = how < 2 && a > 0.62 && a < 2.4 && q > 0; m.position.set(...fly(q)); m.scale.setScalar(1 - i * 0.075); });
    board.current.material = a > 0.95 && a < 4.2 ? S.on[how] : S.off;
    const out = how === 2 && a < 4.6 ? seg(a, 0.6, 1.5) * (1 - soft(seg(a, 4, 4.5))) : 0; wick.current.forEach((m, i) => { if (!m) return; const s = i - 1; m.position.set(s * (0.07 + out * 0.34), 0.2 + Math.sin(out * 3.14) * 0.75, 0.62 + out * (0.3 + (i % 2) * 0.25)); m.rotation.set(out * 7, 0, -s * out * 5); });
  });
  const wall = mat('#e8f2ff', { r: 0.7 });
  return (
    <group>
      <Bake k="stadium"><Puck a={[2.62, 0.24]} bv={0.09} m={mat('#0f8a4b', { r: 0.8 })} position-y={-0.12} scale={[1, 1, 0.94]} />
      <mesh geometry={geo('fld', () => new THREE.CircleGeometry(1.62, 64))} material={mat('#ffffff', { r: 0.95, map: S.grass })} rotation-x={-Math.PI / 2} position-y={0.012} scale={[1, 0.9, 1]} receiveShadow />
      <Ring a={[1.56, 0.03]} m={mat('#fff')} rotation-x={Math.PI / 2} position-y={0.03} scale={[1, 0.9, 1]} still />
      <Box a={[0.44, 0.03, 1.5]} rd={0.01} m={mat('#e9c98d', { r: 0.95 })} position={[0, 0.02, 0.05]} still />
      {[-0.6].map((z) => <group key={z} position={[0, 0, z]}>{[-0.07, 0, 0.07].map((x) => <Cyl key={x} a={[0.018, 0.018, 0.34]} n={10} m={mat('#fff6e2')} position={[x, 0.2, 0]} />)}</group>)}
      {[0, 1, 2, 3, 4].map((r) => <mesh key={r} geometry={geo(`stand${r}`, () => { const s = new THREE.Shape(), R = 1.72 + r * 0.15, w = 0.085; s.absarc(0, 0, R + w, -0.48, Math.PI + 0.48, false); s.absarc(0, 0, R - w, Math.PI + 0.48, -0.48, true); const g = new THREE.ExtrudeGeometry(s, { depth: 0.28 + r * 0.16, bevelEnabled: false, curveSegments: 60 }); g.rotateX(-Math.PI / 2); g.scale(1, 1, 1); return g; })} material={wall} scale={[1, 1, (1.5 + r * 0.15) / (1.72 + r * 0.15)]} castShadow receiveShadow />)}
      {[[-2.15, 0.55], [2.15, 0.55], [-1.55, -1.75], [1.55, -1.75]].map(([x, z], i) => <group key={i} position={[x, 0, z]} rotation-y={Math.atan2(-x, -z)}><Cyl a={[0.035, 0.055, 2.3]} n={12} m={mat('#c9d6ea', { r: 0.4, m: 0.4 })} position-y={1.15} /><group position={[0, 2.38, 0]} rotation-x={0.35}><Box a={[0.56, 0.36, 0.1]} rd={0.04} m={mat('#33415c')} />{[0, 1, 2, 3, 4, 5].map((k) => <Ball key={k} a={0.062} n={14} m={mat('#fff7cf', { e: 1.4 })} position={[-0.17 + (k % 3) * 0.17, 0.08 - Math.floor(k / 3) * 0.16, 0.05]} still />)}</group></group>)}
      <Box a={[1.3, 0.72, 0.14]} rd={0.07} m={mat('#0a2a4d')} position={[0, 1.62, -2.28]} />{[-0.4, 0.4].map((x) => <Cyl key={x} a={[0.04, 0.04, 0.7]} n={10} m={mat('#33415c')} position={[x, 1.02, -2.3]} />)}</Bake>
      <instancedMesh ref={crowd} args={[geo('fan', () => new THREE.SphereGeometry(0.062, 10, 8)), mat('#ffffff', { r: 0.6 }), N]} frustumCulled={false} />
      <group position={[0, 1.62, -2.28]}><mesh ref={board} geometry={geo('brd', () => new THREE.PlaneGeometry(1.14, 0.57))} material={S.off} position-z={0.08} /></group>
      <group position={[0.42, 0.98, 0.82]}><group ref={bat}><Bat position-y={-1.45} scale={0.78} /></group></group>
      {[0, 1, 2].map((i) => <mesh key={i} ref={(m) => { wick.current[i] = m; }} geometry={geo('stump', () => new THREE.CylinderGeometry(0.02, 0.02, 0.34, 10))} material={mat('#fff6e2')} castShadow />)}
      <CricketBall ref={ball as any} />
      {Array.from({ length: 11 }, (_, i) => <mesh key={i} ref={(m) => { trail.current[i] = m; }} geometry={geo('tr', () => new THREE.SphereGeometry(0.075, 12, 10))} material={mat('#ffe08a', { e: 0.9, o: 0.75 })} />)}
    </group>
  );
}

/* ---------- PDF Kitchen: the chef lifts the lid and out come PDFs, photos, scans and signed pages */
function Kitchen({ act }: WorldProps) {
  const chef = useRef<THREE.Group>(null!), hat = useRef<THREE.Group>(null!), lid = useRef<THREE.Group>(null!), spoon = useRef<THREE.Group>(null!), sh = useRef<(THREE.Group | null)[]>([]), puff = useRef<(THREE.Mesh | null)[]>([]);
  const pages = useMemo(sheets, []); // one sheet for each kind of job the app does
  const FROM = 8, X = 0.86, Z = 0.42, SPOT = [[0.3, 2.12], [-1.93, 2.76], [-1.14, 3.12], [1.12, 2.12], [-0.22, 3.08], [0.62, 2.98], [1.46, 3.02], [-1.98, 1.78]];
  useTick((st) => {
    const a = act.current!.t, t = st.clock.elapsedTime, up = outBack(seg(a, 0.3, 0.7)) * (a >= 0.3 ? 1 : 0) * (1 - soft(seg(a, 4.6, 5.1))), hop = Math.sin(seg(a, 0.25, 0.75) * Math.PI);
    chef.current.position.y = hop * 0.34 + Math.abs(Math.sin(t * 1.6)) * 0.03; chef.current.rotation.set(0, 0.16 + Math.sin(t * 0.7) * 0.1, Math.sin(t * 1.6) * 0.03);
    hat.current.position.y = 1.56 + Math.sin(seg(a, 0.32, 0.95) * Math.PI) * 0.4; hat.current.rotation.z = Math.sin(t * 1.6 + 0.6) * 0.04 + hop * 0.12;
    const rattle = a > 5 ? Math.max(0, Math.sin(t * 1.1)) * Math.sin(t * 26) * 0.012 : 0;
    lid.current.position.set(X + up * 1.12, 0.86 + up * 0.72 + Math.abs(rattle), Z - up * 0.35); lid.current.rotation.set(0, 0, -up * 0.75 + rattle);
    spoon.current.rotation.set(0.3 + Math.cos(t * 2.2) * 0.1, 0, 0.42 + Math.sin(t * 2.2) * 0.12);
    sh.current.forEach((g, i) => { if (!g) return; const q = soft(seg(a, 0.5 + i * 0.1, 1.5 + i * 0.1)) * (1 - soft(seg(a, 4 + i * 0.05, 4.7 + i * 0.05))), [x, y] = SPOT[i]; g.visible = q > 0.01; g.scale.setScalar(0.2 + q * 0.34); g.position.set(X + (x - X) * q, 0.6 + (y - 0.6) * q + Math.sin(q * Math.PI) * 0.5 + Math.sin(t * 1.3 + i * 1.7) * 0.05 * q, Z + (-0.75 - (i % 2) * 0.12 - Z) * q); g.rotation.set(0.04 + Math.sin(t + i) * 0.1, -x * 0.12 + (1 - q) * 5 + Math.sin(t * 0.9 + i * 2) * 0.16, (hash(i + 5) - 0.5) * 0.4); });
    puff.current.forEach((m, i) => { if (!m) return; const k = (t * 0.42 + i / 4) % 1; m.position.set(X + Math.sin(k * 5 + i * 2) * 0.16, 1.02 + k * 1.1, Z); m.scale.setScalar(0.35 + k * 0.9); m.visible = a > 5.2 || a < 0.3; });
  });
  const pot = mat('#4f46e5', { r: 0.28, m: 0.1 }), dark = mat('#312e81', { r: 0.35 }), gold = mat('#f59e0b', { r: 0.3, m: 0.25 });
  return (
    <group>
      <Island c="#e3e8ff" side="#8e9df5" />
      <group position={[-0.62, 0, -0.35]}><group ref={chef}><Chef hat={hat as any} scale={1.02} /></group></group>
      <Bake k="pot" position={[X, 0, Z]}><Puck a={[0.74, 0.12]} m={dark} position-y={0.06} /><Cyl a={[0.66, 0.6, 0.68]} m={pot} position-y={0.46} /><Ring a={[0.66, 0.045]} m={gold} rotation-x={Math.PI / 2} position-y={0.8} /><Cyl a={[0.62, 0.62, 0.02]} m={mat('#ffe3a6', { r: 0.7 })} position-y={0.805} still />{[-1, 1].map((k) => <Ring key={k} a={[0.13, 0.045]} m={gold} position={[k * 0.72, 0.6, 0]} rotation-x={Math.PI / 2} />)}</Bake>
      <group ref={lid} position={[X, 0.86, Z]}><Bake k="lid"><Cyl a={[0.34, 0.68, 0.16]} m={pot} position-y={0.06} /><Cyl a={[0.68, 0.68, 0.05]} m={gold} position-y={-0.03} /><Ball a={0.1} m={gold} n={20} position-y={0.22} /></Bake></group>
      <group ref={spoon} position={[0.28, 0.98, 0.12]}><Bake k="spoon"><Cyl a={[0.04, 0.04, 0.95]} n={14} m={mat('#c98a4b', { r: 0.8 })} position-y={0.1} /><Ball a={0.13} m={mat('#ffffff', { r: 0.55 })} n={20} position-y={-0.12} /><Ball a={0.13} m={mat('#c98a4b', { r: 0.8 })} n={20} position-y={0.62} scale={[1, 1.35, 0.45]} /></Bake></group>
      {[0, 1, 2, 3].map((i) => <mesh key={i} ref={(m) => { puff.current[i] = m; }} geometry={geo('puff', () => new THREE.SphereGeometry(0.15, 16, 12))} material={mat('#ffffff', { o: 0.42, r: 1 })} />)}
      {Array.from({ length: FROM }, (_, i) => <group key={i} ref={(g) => { sh.current[i] = g; }} visible={false}><Bake k={`page${i}`}><Box a={[1.45, 1.92, 0.03]} rd={0.012} m={mat('#fff', { r: 0.8 })} /><mesh geometry={geo('pg', () => new THREE.PlaneGeometry(1.38, 1.84))} material={pages[i]} position-z={0.018} receiveShadow /></Bake></group>)}
    </group>
  );
}

/* ---------- LaserBlitz: drones in a living room */
function LaserBlitz({ act }: WorldProps) {
  const d = useRef<(THREE.Group | null)[]>([]), ray = useRef<(THREE.Mesh | null)[]>([]), gun = useRef<THREE.Group>(null!), beam = useRef<THREE.Mesh>(null!), boom = useRef<(THREE.Mesh | null)[]>([]), foe = useRef<THREE.Group>(null!), limb = useRef<(THREE.Group | null)[]>([]);
  const screen = useMemo(() => new THREE.MeshBasicMaterial({ map: aim(), toneMapped: false }), []), from = useMemo(() => V(0, 0, 0), []);
  useTick((st) => {
    const t = st.clock.elapsedTime, a = act.current!.t, wild = a < 3 ? 1 : 0;
    d.current.forEach((g, i) => { if (!g) return; const p = t * (0.55 + i * 0.12 + wild * 0.9) + i * 2.1; g.position.set(Math.sin(p) * (1.05 + i * 0.12), 1.75 + i * 0.34 + Math.sin(p * 1.7) * 0.22, Math.cos(p) * 0.65 + 0.35); g.rotation.set(0.1, Math.sin(p + 1.2) * 0.7, -Math.cos(p) * 0.28);
      // the phone shoots them one by one: a hit drone spins down to the floor and a new one comes in
      const hit = 0.75 + i * 0.75, fall = a < 5 ? seg(a, hit, hit + 0.6) : 0, back = a < 5 ? outBack(seg(a, 3 + i * 0.2, 3.5 + i * 0.2)) * (a > 3 + i * 0.2 ? 1 : 0) : 1, B = boom.current[i]!, bk = seg(a, hit, hit + 0.45);
      if (fall > 0 && a < 3 + i * 0.2) { g.position.y = Math.max(0.25, g.position.y - fall * fall * 2.4); g.rotation.z += fall * 7; } g.scale.setScalar(a < 5 ? Math.max(0.0001, fall < 1 ? 1 - fall * 0.5 : back) : 1);
      B.visible = a < 5 && bk > 0 && bk < 1; if (B.visible) { B.position.copy(g.position); B.scale.setScalar(0.15 + bk * 0.55); B.rotation.z = i + bk; }
      const r = ray.current[i]!, on = !wild && (t * 0.9 + i * 0.37) % 1 < 0.16; r.visible = on; if (on) { const to = V(Math.sin(i * 2.4 + Math.floor(t * 0.9 + i * 0.37)) * 1.1, 0.05, 0.4 + (i % 2) * 0.5), m = g.position.clone().add(to).multiplyScalar(0.5); r.position.copy(m); r.scale.y = g.position.distanceTo(to); r.quaternion.setFromUnitVectors(V(0, 1, 0), to.sub(g.position).normalize()); } });
    // aim at the next drone, and fire just before it falls
    const n = Math.min(2, Math.max(0, Math.floor((a - 0.1) / 0.75))), aimAt = d.current[a < 2.6 ? n : 0]!, shot = a > 0.6 && a < 2.5 && (a % 0.75) < 0.16;
    gun.current.position.set(0.95, 0.72 + Math.sin(t * 1.3) * 0.03, 1.5 + (shot ? 0.07 : 0)); gun.current.rotation.set(-0.12 + (shot ? 0.12 : 0), 0.28 - aimAt.position.x * 0.12, 0.08);
    beam.current.visible = shot; if (shot) { const to = aimAt.position; from.set(0.95, 1.1, 1.4); beam.current.position.copy(from).add(to).multiplyScalar(0.5); beam.current.scale.set(1.8, from.distanceTo(to), 1.8); beam.current.quaternion.setFromUnitVectors(V(0, 1, 0), to.clone().sub(from).normalize()); }
    const w = (t * 0.16) % 2, x = w < 1 ? w : 2 - w; foe.current.position.set(-1.3 + x * 1.7, Math.abs(Math.sin(t * 3)) * 0.03, 0.05); foe.current.rotation.set(0.08, w < 1 ? 1.1 : -1.1, Math.sin(t * 3) * 0.09); limb.current.forEach((g, i) => { if (g) g.rotation.x = Math.sin(t * 3 + i * 3.14) * 0.5; });
  });
  const wall = mat('#5a22a8', { r: 0.8 }), sofa = mat('#ff4fb0', { r: 0.7 }), cush = mat('#ff86cb', { r: 0.7 });
  return (
    <group position-y={0.05}>
      <Bake k="room"><Box a={[3.6, 0.2, 2.9]} rd={0.07} m={mat('#7a35d6', { r: 0.8 })} position-y={-0.1} /><Box a={[3.6, 2.35, 0.14]} rd={0.05} m={wall} position={[0, 1.1, -1.42]} /><Box a={[0.14, 2.35, 2.9]} rd={0.05} m={mat('#4a1a90', { r: 0.8 })} position={[-1.8, 1.1, 0]} />
      <Box a={[1.35, 1.0, 0.06]} rd={0.03} m={mat('#ffffff')} position={[0.75, 1.45, -1.34]} /><Box a={[1.2, 0.85, 0.07]} rd={0.02} m={mat('#ff9a5c', { e: 0.55 })} position={[0.75, 1.45, -1.33]} still /><Box a={[0.05, 0.85, 0.09]} rd={0.01} m={mat('#fff')} position={[0.75, 1.45, -1.32]} still /><Ball a={0.17} m={mat('#ffe27a', { e: 1 })} position={[1.02, 1.56, -1.36]} still />
      <Puck a={[1.02, 0.05]} bv={0.02} m={mat('#ffd23f', { r: 0.95 })} position={[0.25, 0.03, 0.5]} still />
      <group position={[-0.35, 0, -0.75]}><Box a={[1.85, 0.36, 0.8]} rd={0.12} m={sofa} position-y={0.3} /><Box a={[1.85, 0.72, 0.28]} rd={0.12} m={sofa} position={[0, 0.62, -0.32]} />{[-0.93, 0.93].map((x) => <Box key={x} a={[0.26, 0.56, 0.84]} rd={0.11} m={sofa} position={[x, 0.42, 0]} />)}{[-0.4, 0.4].map((x) => <Box key={x} a={[0.74, 0.2, 0.6]} rd={0.09} m={cush} position={[x, 0.54, 0.08]} />)}</group>
      <group position={[0.35, 0, 0.5]}><Box a={[0.95, 0.08, 0.5]} rd={0.03} m={mat('#ffffff')} position-y={0.36} />{[[-0.38, -0.17], [0.38, -0.17], [-0.38, 0.17], [0.38, 0.17]].map(([x, z]) => <Cyl key={`${x}${z}`} a={[0.03, 0.02, 0.34]} n={10} m={mat('#ffb25a')} position={[x, 0.17, z]} />)}<Cyl a={[0.08, 0.06, 0.14]} n={20} m={mat('#35d6ff')} position={[0.22, 0.47, 0]} /></group>
      <group position={[1.42, 0, -0.95]}><Cyl a={[0.2, 0.22, 0.06]} m={mat('#ffd23f')} position-y={0.03} /><Cyl a={[0.025, 0.025, 1.3]} n={10} m={mat('#ffd23f')} position-y={0.68} /><Cyl a={[0.17, 0.32, 0.34]} m={mat('#fff1c4', { e: 0.75 })} position-y={1.4} /></group></Bake>
      {[0, 1, 2].map((i) => <group key={i} ref={(g) => { d.current[i] = g; }}><Drone scale={0.72 - i * 0.07} /></group>)}
      {[0, 1, 2].map((i) => <mesh key={i} ref={(m) => { ray.current[i] = m; }} geometry={geo('ray', () => new THREE.CylinderGeometry(0.018, 0.018, 1, 8))} material={mat('#ff3355', { e: 2 })} />)}
      {[0, 1, 2].map((i) => <mesh key={i} ref={(m) => { boom.current[i] = m; }} geometry={starGeo(0.9, 0.42, 9, 0.02)} material={mat('#ffd23f', { e: 1.2 })} visible={false} />)}
      <mesh ref={beam} geometry={geo('ray', () => new THREE.CylinderGeometry(0.018, 0.018, 1, 8))} material={mat('#46f0ff', { e: 2 })} visible={false} />
      <group ref={gun}><Bake k="phone"><Box a={[0.52, 1.02, 0.08]} rd={0.07} m={mat('#ffffff', { r: 0.3 })} /><mesh geometry={geo('phs', () => new THREE.PlaneGeometry(0.45, 0.9))} material={screen} position-z={0.043} /><Cyl a={[0.05, 0.05, 0.05]} n={16} m={mat('#46f0ff', { e: 1 })} rotation-x={Math.PI / 2} position={[0.14, 0.38, -0.06]} /></Bake></group>
      <group ref={foe} scale={0.62}><Bake k="foe"><Box a={[0.46, 0.56, 0.3]} rd={0.1} m={mat('#ff8f2e', { r: 0.7 })} position-y={0.68} /><Ball a={0.27} m={mat('#8fe36b', { r: 0.6 })} position-y={1.2} /><Ball a={0.06} m={mat('#ffffff')} n={12} position={[-0.1, 1.24, 0.23]} still /><Ball a={0.06} m={mat('#ffffff')} n={12} position={[0.1, 1.24, 0.23]} still /><Ball a={0.03} m={mat('#1a1440')} n={10} position={[-0.09, 1.23, 0.285]} still /><Ball a={0.03} m={mat('#1a1440')} n={10} position={[0.11, 1.23, 0.285]} still /><Box a={[0.18, 0.05, 0.05]} rd={0.02} m={mat('#1a1440')} position={[0, 1.08, 0.24]} still />{[-0.25, 0.25].map((x) => <Cyl key={x} a={[0.07, 0.07, 0.5]} n={12} m={mat('#8fe36b', { r: 0.6 })} rotation-x={1.45} position={[x, 0.86, 0.28]} />)}</Bake>{[-0.12, 0.12].map((x, i) => <group key={x} ref={(g) => { limb.current[i] = g; }} position={[x, 0.42, 0]}><Cyl a={[0.08, 0.07, 0.42]} n={12} m={mat('#3b3f8f', { r: 0.7 })} position-y={-0.2} /></group>)}</group>
    </group>
  );
}

/* ---------- AutoForward: one post in, many out */
function AutoForward({ act }: WorldProps) {
  const N = 18, pl = useRef<THREE.InstancedMesh>(null!), gate = useRef<THREE.Group>(null!), box = useRef<(THREE.Group | null)[]>([]), hue = useMemo(() => ['#8b93ad', '#ffc2d3', '#ffe0a3', '#b5f2d3'].map((c) => new THREE.Color(c)), []);
  const paths = useMemo(() => [-1, 0, 1].map((k) => new THREE.CatmullRomCurve3([V(-1.55, 0.95, 0.5), V(-1.05, 1.5, 0.3), V(-0.15, 1.12, 0), V(0.55, 1.35, k * 0.35), V(1.1, 1.75, k * 0.85), V(1.52, 0.86, k * 1.02)])), []);
  const cloud = (x: number, y: number, z: number, s: number) => <Bake k="cloud" position={[x, y, z]} scale={s}>{[[0, 0, 0.42], [0.42, -0.06, 0.32], [-0.42, -0.08, 0.3], [0.12, 0.2, 0.3]].map(([a, b, r], i) => <Ball key={i} a={r} n={20} m={mat('#ffffff', { r: 0.95 })} position={[a, b, 0]} still />)}</Bake>;
  useTick((st) => {
    const t = st.clock.elapsedTime, a = act.current!.t, burst = a < 2.4;
    for (let i = 0; i < N; i++) { const p = paths[i % 3], u = i < 6 ? (t * 0.22 + i / 6) % 1 : burst ? c01((a - (i - 6) * 0.07) / 1.25) : 1, live = u > 0.01 && u < 0.985; const q = p.getPointAt(u), n = p.getTangentAt(u); O.position.copy(q); O.quaternion.setFromUnitVectors(V(1, 0, 0), n); O.scale.setScalar(live ? 0.62 * Math.min(1, u * 9, (1 - u) * 9) + 0.001 : 0.0001); O.updateMatrix(); pl.current.setMatrixAt(i, O.matrix); pl.current.setColorAt(i, hue[q.x < -0.15 ? 0 : 1 + (i % 3)]); }
    pl.current.instanceMatrix.needsUpdate = true; pl.current.instanceColor!.needsUpdate = true;
    gate.current.rotation.x = t * 1.6 + (burst ? a * 3 : 0);
    box.current.forEach((g, i) => { if (!g) return; const k = burst && a > 1.1 ? Math.abs(Math.sin((a - 1.1) * 11 + i)) * (2.4 - a) * 0.1 : 0; g.scale.set(1 - k * 0.5, 1 + k, 1 - k * 0.5); });
  });
  const Bubble = ({ c, is = 'text' }: { c: string; is?: string }) => <Bake k={`bub${c}`}><Box a={[0.86, 0.6, 0.26]} rd={0.13} m={mat(c, { r: 0.35 })} position-y={0.52} /><mesh geometry={geo('tail', () => new THREE.ConeGeometry(0.13, 0.26, 4))} material={mat(c, { r: 0.35 })} position={[-0.22, 0.17, 0]} rotation={[Math.PI, 0.78, 0]} castShadow />{is === 'photo' && <><Box a={[0.6, 0.38, 0.03]} rd={0.05} m={mat('#ffffff')} position={[0, 0.53, 0.13]} still /><mesh geometry={geo('hill', () => new THREE.CircleGeometry(0.17, 3, Math.PI / 2))} material={mat('#25cf8b')} position={[-0.08, 0.45, 0.152]} /><mesh geometry={geo('hill2', () => new THREE.CircleGeometry(0.11, 3, Math.PI / 2))} material={mat('#12a06a')} position={[0.12, 0.42, 0.153]} /><Ball a={0.045} m={mat('#ffc53a')} n={14} position={[0.16, 0.62, 0.14]} scale={[1, 1, 0.3]} still /></>}{is === 'video' && <><Cyl a={[0.19, 0.19, 0.03]} m={mat('#ffffff')} rotation-x={Math.PI / 2} position={[0, 0.52, 0.13]} still /><mesh geometry={geo('playb', () => new THREE.CircleGeometry(0.1, 3))} material={mat('#c77700')} position={[0.01, 0.52, 0.152]} /></>}{is === 'text' && [0.62, 0.5, 0.38].map((y, i) => <Box key={y} a={[0.56 - i * 0.12, 0.05, 0.03]} rd={0.02} m={mat('#ffffff')} position={[-i * 0.06, y + 0.03, 0.14]} still />)}</Bake>;
  return (
    <group>
      <Island c="#5aa9ff" side="#1465d1" R={2.15} />
      <group position={[-1.55, 0, 0.5]} rotation-y={0.35}><Puck a={[0.5, 0.16]} m={mat('#ffffff', { r: 0.6 })} position-y={0.08} /><group position-y={0.12}><Bubble c="#1b1f4b" /></group></group>
      {[-1, 0, 1].map((k, i) => <group key={k} position={[1.52, 0, k * 1.02]} rotation-y={-0.35}><Puck a={[0.46, 0.12]} m={mat('#ffffff', { r: 0.6 })} position-y={0.06} /><group ref={(g) => { box.current[i] = g; }} position-y={0.08}><Bubble c={['#ff5a8a', '#ffb52e', '#25cf8b'][i]} is={['photo', 'video', 'text'][i]} /></group></group>)}
      <group position={[-0.15, 1.12, 0]}><group ref={gate}><Bake k="gate"><Ring a={[0.58, 0.1]} m={mat('#ffd23f', { r: 0.3 })} rotation-y={Math.PI / 2} />{[0, 1, 2, 3, 4, 5].map((i) => <Ball key={i} a={0.085} n={18} m={mat(i % 2 ? '#ff5a8a' : '#ffffff')} position={[0, Math.cos(i * 1.047) * 0.58, Math.sin(i * 1.047) * 0.58]} />)}</Bake></group></group>
      <Cyl a={[0.09, 0.2, 0.5]} m={mat('#ffffff')} position={[-0.15, 0.25, 0]} />
      <instancedMesh ref={pl} args={[planeGeo(), mat('#ffffff', { r: 0.6, side: THREE.DoubleSide, flat: true }), N]} castShadow frustumCulled={false} />
      {cloud(-0.9, 2.75, -1.5, 0.6)}{cloud(1.5, 2.5, -1.4, 0.9)}
    </group>
  );
}

/* ---------- Jyotara: a golden orrery */
function Jyotara({ act }: WorldProps) {
  const r = useRef<(THREE.Group | null)[]>([]), spin = useRef(0), sun = useRef<THREE.Mesh>(null!), wheel = useRef<THREE.Group>(null!), dust = useRef<THREE.Points>(null!);
  const zod = useMemo(() => mat('#ffffff', { r: 0.5, map: zodiac() }), []), P = useMemo(() => ({ cards: tarot(), chart: mat('#ffffff', { r: 0.7, map: kundli() }) }), []), cards = useRef<(THREE.Group | null)[]>([]);
  const pts = useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: 170 }, (_, i) => { const a = hash(i) * 6.28, R = 2 + hash(i + 40) * 3.2; return [Math.cos(a) * R, hash(i + 90) * 5 - 1.2, Math.sin(a) * R - 1.5]; }).flat(), 3)); return g; }, []);
  useTick((st, dt) => {
    const a = act.current!.t, t = st.clock.elapsedTime, fast = a < 3.4 ? soft(seg(a, 0, 0.5)) * (1 - soft(seg(a, 1.6, 3.4))) : 0; spin.current += Math.min(dt, 0.05) * (0.35 + fast * 7);
    r.current.forEach((g, i) => { if (g) g.rotation.y = spin.current * [1.6, 1, 0.62][i] + i * 2.2; });
    wheel.current.rotation.y = -spin.current * 0.22; sun.current.rotation.y = t * 0.6; sun.current.scale.setScalar(1 + Math.sin(t * 2) * 0.03 + fast * 0.25); dust.current.rotation.y = t * 0.02 + spin.current * 0.03;
    // the birth chart and three Tarot cards rise out of the wheel
    cards.current.forEach((g, i) => { if (!g) return; const k = a < 7 ? outBack(seg(a, 1.2 + i * 0.22, 1.9 + i * 0.22)) * (a > 1.2 + i * 0.22 ? 1 : 0) * (1 - soft(seg(a, 5.8 + i * 0.1, 6.5 + i * 0.1))) : 0; g.visible = k > 0.01; g.scale.setScalar(Math.max(0.0001, k)); g.position.set([-1.12, -0.4, 0.28, 0.96][i] * (0.4 + k * 0.6), 0.35 + k * [0.5, 0.18, 0.18, 0.5][i] + Math.sin(t * 1.4 + i) * 0.04, 1.35 + [0, 0.3, 0.3, 0][i]); g.rotation.set(-0.3, [0.3, 0.1, -0.1, -0.3][i] + (1 - Math.min(1, k)) * 5, 0); });
  });
  const gold = mat('#ffc94d', { r: 0.24, m: 0.65 });
  return (
    <group>
      <points ref={dust} geometry={pts}><pointsMaterial color="#fff3c9" size={0.05} transparent opacity={0.9} sizeAttenuation /></points>
      <group ref={wheel} position-y={0.02}><Puck a={[2, 0.2]} bv={0.07} m={gold} position-y={-0.1} /><mesh geometry={geo('zd', () => new THREE.CircleGeometry(1.9, 72))} material={zod} rotation-x={-Math.PI / 2} position-y={0.012} receiveShadow /></group>
      {[P.chart, ...P.cards].map((m, i) => <group key={i} ref={(g) => { cards.current[i] = g; }} visible={false}><Bake k={`tarot${i}`}><Box a={i ? [0.6, 0.96, 0.03] : [0.86, 0.86, 0.03]} rd={0.012} m={gold} /><mesh geometry={i ? geo('tcard', () => new THREE.PlaneGeometry(0.56, 0.9)) : geo('kcard', () => new THREE.PlaneGeometry(0.8, 0.8))} material={m} position-z={0.018} /></Bake></group>)}
      <Cyl a={[0.07, 0.24, 0.75]} m={gold} position-y={0.37} /><Ball a={0.13} m={gold} position-y={0.78} />
      <group position-y={1.5}>
        <mesh ref={sun} geometry={geo('sun', () => new THREE.IcosahedronGeometry(0.42, 5))} material={mat('#ffb52e', { r: 0.5, e: 0.55 })} castShadow />
        {[[0.82, 0.1, 0.17, '#6fd3ff'], [1.2, -0.24, 0.24, '#ff7a9c'], [1.62, 0.18, 0.2, '#9be27a']].map(([R, tilt, s, c], i) => <group key={i} rotation-z={tilt as number} rotation-x={(tilt as number) * 0.8}><Ring a={[R as number, 0.022]} m={gold} rotation-x={Math.PI / 2} /><group ref={(g) => { r.current[i] = g; }}>{i === 1 ? <Planet c={c as string} s={0.8} position-x={R as number} /> : <Ball a={s as number} m={mat(c as string)} position-x={R as number} />}{i === 2 && <Ball a={0.09} m={mat('#fff')} position={[-1.62, 0, 0]} />}</group></group>)}
      </group>
    </group>
  );
}

/* ---------- Sillage: the notes leave the bottle */
const petal = () => geo('petal', () => { const g = new THREE.PlaneGeometry(2, 1, 14, 14), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const u = a.getX(i), v = a.getY(i) + 0.5, w = 0.21 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.06 + v * 0.8)), 0.8) + 0.012; a.setXYZ(i, u * w * (1 - 0.35 * v ** 6), v * 0.42 - 0.05 * u * u * v - 0.2, 0.1 * u * u - 0.16 * (v - 0.45) ** 2); } g.computeVertexNormals(); return g; });
const thread = () => geo('thread', () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-0.22, 0, 0), V(-0.07, 0.06, 0.02), V(0.08, -0.03, -0.02), V(0.22, 0.05, 0.03)]), 16, 0.017, 6));
const gem = () => geo('gem', () => new THREE.IcosahedronGeometry(0.14, 0));
const chip = () => geo('chip', () => new RoundedChip());
class RoundedChip extends THREE.BoxGeometry { constructor() { super(0.34, 0.08, 0.13, 6, 1, 2); const a = this.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, a.getY(i) + (hash(Math.round(a.getX(i) * 90) + Math.round(a.getZ(i) * 60)) - 0.5) * 0.04); this.computeVertexNormals(); } }
function Sillage({ act }: WorldProps) {
  const cap = useRef<THREE.Group>(null!), bot = useRef<THREE.Group>(null!), im = useRef<(THREE.InstancedMesh | null)[]>([]);
  const K = useMemo(() => [{ g: petal(), m: mat('#e8274f', { r: 0.55, side: THREE.DoubleSide }), n: 16 }, { g: thread(), m: mat('#ff5a1f', { r: 0.5 }), n: 18 }, { g: gem(), m: mat('#ffb02e', { r: 0.15, e: 0.25, flat: true }), n: 11 }, { g: chip(), m: mat('#5a2d18', { r: 0.9 }), n: 9 }], []);
  useTick((st) => {
    const a = act.current!.t, t = st.clock.elapsedTime, open = a < 6.4 ? outBack(seg(a, 0.05, 0.7)) * (1 - soft(seg(a, 5.6, 6.3))) : 0;
    cap.current.position.set(open * 0.95, 0.95 + open * 0.75 + Math.sin(t * 1.5) * 0.05 * open, 0); cap.current.rotation.set(open * 0.4, open * 0.8, -open * 0.7);
    bot.current.rotation.y = -0.35 + Math.sin(t * 0.5) * 0.25; bot.current.position.y = 1.02 + Math.sin(t * 1.1) * 0.03;
    K.forEach((k, j) => { const mesh = im.current[j]; if (!mesh) return; for (let i = 0; i < k.n; i++) { const b = hash(i * 7.1 + j * 31), c = hash(i * 3.7 + j * 17), u = a < 6.4 ? soft(seg(a, 0.45 + j * 0.22 + b * 0.7, 1.9 + j * 0.25 + b * 0.8)) * (1 - soft(seg(a, 5.2 + b * 0.3, 6 + b * 0.3))) : 0, th = i * 2.399 + j + u * 2.4 + t * (0.12 + c * 0.1), R = (0.85 + b * 1.35) * u; O.position.set(Math.cos(th) * R, 1.85 + Math.sin(u * 3.14) * 0.6 + (c * 2.3 - 1.35) * u + Math.sin(t * 0.8 + i) * 0.05, Math.sin(th) * R * 0.8); O.rotation.set(t * 0.4 + i, t * 0.3 + i * 2, i); O.scale.setScalar(Math.max(0.0001, Math.min(1, u * 3)) * (0.85 + c * 0.5)); O.updateMatrix(); mesh.setMatrixAt(i, O.matrix); } mesh.instanceMatrix.needsUpdate = true; });
  });
  return (
    <group>
      <Island c="#d1602c" side="#7c290b" R={1.7} /><Puck a={[0.95, 0.3]} bv={0.08} m={mat('#f7d9b0', { r: 0.6 })} position-y={0.15} />
      <group ref={bot} scale={1.16}><Bottle cap={cap} /></group>
      {K.map((k, j) => <instancedMesh key={j} ref={(x) => { im.current[j] = x; }} args={[k.g, k.m, k.n]} castShadow frustumCulled={false} />)}
    </group>
  );
}

/* ---------- RugGuard: the rug, and what stands on it */
function RugGuard({ act }: WorldProps) {
  const rug = useRef<THREE.Mesh>(null!), roll = useRef<THREE.Group>(null!), co = useRef<(THREE.Group | null)[]>([]), sh = useRef<THREE.Group>(null!), whale = useRef<THREE.Group>(null!);
  const L = 3, tex = useMemo(() => paint(768, 512, (g) => { g.fillStyle = '#d6263f'; g.fillRect(0, 0, 768, 512); g.strokeStyle = '#ffe3a8'; g.lineWidth = 16; g.strokeRect(36, 36, 696, 440); g.strokeStyle = '#1f2f8f'; g.lineWidth = 26; g.strokeRect(72, 72, 624, 368); g.translate(384, 256); [[190, '#1f2f8f'], [140, '#ffe3a8'], [92, '#d6263f'], [48, '#ffb52e']].forEach(([r, c]) => { g.fillStyle = c as string; g.save(); g.scale(1.25, 0.86); g.rotate(0.785); g.fillRect(-(r as number) * 0.78, -(r as number) * 0.78, (r as number) * 1.56, (r as number) * 1.56); g.restore(); }); }), []);
  const m = useMemo(() => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 }), [tex]);
  const g0 = useMemo(() => { const g = new THREE.PlaneGeometry(L, 2, 60, 1); g.rotateX(-Math.PI / 2); return g; }, []);
  const home = useMemo(() => [[-0.55, 0.07, 0.1], [-0.55, 0.2, 0.1], [-0.52, 0.33, 0.12], [-0.57, 0.46, 0.08], [0.5, 0.07, 0.25], [0.52, 0.2, 0.25], [0.48, 0.33, 0.24], [0, 0.07, -0.45], [0.02, 0.2, -0.45], [0, 0.07, 0.62]], []);
  useTick((st) => {
    const a = act.current!.t, t = st.clock.elapsedTime, on = a < 6, pull = on ? soft(seg(a, 0.15, 0.95)) * (1 - soft(seg(a, 5, 5.8))) : 0, cut = pull * (L - 0.1);
    const p = g0.attributes.position, base = L / 2; // the right-hand part of the rug is wound up into the roll
    for (let i = 0; i < p.count; i++) { const col = i % 61, x0 = -base + (col / 60) * L; p.setX(i, Math.max(x0, -base + cut)); p.setY(i, 0.03 + (pull > 0 && pull < 1 ? Math.sin(x0 * 9 + a * 20) * 0.03 * (1 - pull) : 0)); }
    p.needsUpdate = true; rug.current.visible = pull < 0.985;
    const R = 0.05 + Math.sqrt(cut) * 0.115; roll.current.visible = cut > 0.05; roll.current.position.set(-base + cut, 0.02 + R, 0); roll.current.scale.set(R, 1, R); roll.current.rotation.set(Math.PI / 2, -cut * 5, 0);
    co.current.forEach((g, i) => { if (!g) return; const [x, y, z] = home[i], b = hash(i * 3 + 1), k = on ? seg(a, 0.2 + b * 0.18, 1.35 + b * 0.35) : 0, back = on ? soft(seg(a, 5 + i * 0.05, 5.7 + i * 0.03)) : 0, land = 0.07; const fx = x - 0.5 + (b - 0.3) * 1.6, fz = z + (hash(i + 20) - 0.45) * 1.5, r2 = Math.min(1, 1.62 / Math.hypot(fx, fz)); const X = x + (fx * r2 - x) * k, Z = z + (fz * r2 - z) * k, Y = y + Math.sin(k * 3.14) * (1.1 + b * 0.9) + (land + (i % 3) * 0.02 - y) * k; g.position.set(X + (x - X) * back, Y + (y - Y) * back + Math.sin(back * 3.14) * 0.5, Z + (z - Z) * back); g.rotation.set(k * (1 - back) * 6.28 * (1 + Math.round(b)), 0, k * (1 - back) * 6.28); });
    const s = on ? outBack(seg(a, 1.7, 2.2)) * (a > 1.7 ? 1 : 0) * (1 - soft(seg(a, 4.6, 5))) : 0; sh.current.scale.setScalar(Math.max(0.0001, s) * 1.35); sh.current.position.y = 1.45 + Math.sin(t * 1.8) * 0.06; sh.current.rotation.y = Math.sin(t * 1.2) * 0.35;
    const w = (t % 7) / 2.4; whale.current.visible = w < 1; whale.current.position.set(-1.7 + w * 3.4, -0.55 + Math.sin(w * 3.14) * 1.75, -1.75); whale.current.rotation.set(-0.62, -0.45, Math.cos(w * 3.14) * 0.75);
  });
  const fr = mat('#ffe3a8', { r: 0.9 });
  return (
    <group>
      <Island c="#ffe07a" side="#e09a00" R={2.05} />
      <mesh ref={rug} geometry={g0} material={m} receiveShadow frustumCulled={false} />
      <group ref={roll}><Cyl a={[1, 1, 2]} m={mat('#a81a30', { r: 0.95 })} /><Cyl a={[0.8, 0.8, 2.01]} m={fr} still /><Cyl a={[0.55, 0.55, 2.02]} m={mat('#a81a30', { r: 0.95 })} still /></group>
      {home.map((h, i) => <group key={i} ref={(g) => { co.current[i] = g; }} position={h as [number, number, number]}><Coin s={0.92} sign="M" c={i > 6 ? '#ff9d6b' : '#fff1c9'} d={i > 6 ? '#8c2f06' : '#b07a12'} /></group>)}
      <group ref={sh}><Shield bad /></group>
      <group ref={whale} visible={false}><Whale /></group>
    </group>
  );
}

/* ---------- Crypto Tax: thirty per cent of the coin */
function CryptoTax({ act }: WorldProps) {
  const w = useRef<THREE.Group>(null!), all = useRef<THREE.Group>(null!), knife = useRef<THREE.Group>(null!), slip = useRef<THREE.Group>(null!), purse = useRef<THREE.Group>(null!);
  const A = Math.PI * 2 * 0.3, from = -Math.PI / 2 - A / 2, top = mat('#ffd25a', { r: 0.28, m: 0.4 }), cut = mat('#ff9d1f', { r: 0.4, m: 0.2 });
  const T = useMemo(() => { const paper = paint(300, 460, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 300, 460); g.fillStyle = '#0a3a26'; g.font = '800 44px "Gabarito Variable", sans-serif'; g.fillText('Tax report', 28, 66); g.fillStyle = '#b9d9c8'; for (let i = 0; i < 7; i++) { g.fillRect(28, 106 + i * 32, 120 - (i % 3) * 20, 11); g.fillRect(200, 106 + i * 32, 72, 11); } g.fillStyle = '#12b886'; g.fillRect(28, 352, 244, 74); g.fillStyle = '#fff'; g.font = '800 42px "Gabarito Variable", sans-serif'; g.textAlign = 'center'; g.fillText('Ready', 150, 404); }); return { paper: mat('#ffffff', { r: 0.8, map: paper }), pct: new THREE.MeshBasicMaterial({ map: label('30%', 256, 128, 104, '#7a3d00'), transparent: true, toneMapped: false }), rup: new THREE.MeshBasicMaterial({ map: label('₿', 256, 256, 230, '#b3730a'), transparent: true, toneMapped: false }) }; }, []);
  useTick((st) => {
    const a = act.current!.t, t = st.clock.elapsedTime, on = a < 5.4, back = soft(seg(a, 4.5, 5.2)), chop = on ? soft(seg(a, 0.1, 0.45)) : 0, k = on ? outBack(seg(a, 0.5, 1.15)) * (a > 0.5 ? 1 : 0) * (1 - back) : 0;
    all.current.position.y = 0.85 + Math.sin(t * 1.1) * 0.04; all.current.rotation.y = Math.sin(t * 0.45) * 0.16;
    const slot = 0.13; w.current.position.set(0, k * 0.1, slot + k * 0.78); w.current.rotation.x = k * 0.14;
    knife.current.position.set(0.72, 2.75 - chop * 1.35 + soft(seg(a, 0.6, 1.1)) * 1.35 * (on ? 1 : 0), 0.75); knife.current.rotation.z = 0.12 + Math.sin(t * 1.4) * 0.05 * (1 - chop);
    const s = on ? soft(seg(a, 1.2, 1.9)) * (1 - back) : 0; purse.current.rotation.y = t * 0.5; purse.current.children.forEach((c, i) => { c.position.y = Math.sin(t * 1.3 + i * 2) * 0.12; c.rotation.y = -t * 1.4; });
    slip.current.position.set(-1.55, 0.5 + s * 1.55, 0.15); slip.current.scale.setScalar(Math.max(0.0001, s)); slip.current.rotation.set(-0.06, 0.4 + Math.sin(t) * 0.08, 0.1);
  });
  return (
    <group>
      <Island c="#d6f8e6" side="#5fc99a" />
      <Cyl a={[1.05, 1.2, 0.2]} m={mat('#ffffff', { r: 0.5 })} position-y={0.1} /><Cyl a={[0.2, 0.3, 0.5]} m={mat('#ffffff', { r: 0.5 })} position-y={0.4} />
      <group ref={all} rotation-x={0.12}><group rotation-x={0.34}>
        <mesh geometry={wedge(1.35, 0.42, from + A, Math.PI * 2 - A)} material={[top, cut]} castShadow receiveShadow />
        <mesh geometry={geo('rupee', () => new THREE.PlaneGeometry(1.1, 1.1))} material={T.rup} rotation-x={-Math.PI / 2} position={[0, 0.468, -0.42]} />
        <group ref={w}><mesh geometry={wedge(1.35, 0.42, from, A)} material={[mat('#ffb13d', { r: 0.3, m: 0.35 }), mat('#ff7a1f', { r: 0.4 })]} castShadow receiveShadow /><mesh geometry={geo('pct', () => new THREE.PlaneGeometry(0.8, 0.4))} material={T.pct} rotation-x={-Math.PI / 2} position={[0, 0.468, 1.0]} scale={0.72} /></group>
      </group></group>
      <group ref={knife}><Box a={[0.05, 0.55, 1.15]} rd={0.02} m={mat('#eef4ff', { r: 0.15, m: 0.8 })} position={[0, -0.3, 0]} /><Box a={[0.14, 0.2, 0.75]} rd={0.07} m={mat('#0f5a3c')} position={[0, -0.06, 0.92]} /></group>
      <group ref={purse} position={[0.1, 2.3, -1]}>{[['Ξ', '#b9b2ff', '#3a2fa0'], ['₮', '#2fd9a0', '#075e45'], ['$', '#3f8cff', '#0c3a8c']].map(([k, c, d], i) => <group key={k} position={[Math.cos(i * 2.094) * 2, 0, Math.sin(i * 2.094) * 1.7]}><Coin s={0.46} sign={k} c={c} d={d} rotation-x={Math.PI / 2} /></group>)}</group>
      <group ref={slip}><Box a={[0.95, 1.45, 0.03]} rd={0.012} m={mat('#fff')} /><mesh geometry={geo('slip', () => new THREE.PlaneGeometry(0.9, 1.4))} material={T.paper} position-z={0.018} /></group>
    </group>
  );
}

/* ---------- Dewra: drop, fizz, glow */
function Dewra({ act }: WorldProps) {
  const can = useMemo(() => mat('#ffffff', { r: 0.45, map: tube() }), []);
  const N = 70, tab = useRef<THREE.Group>(null!), bub = useRef<THREE.InstancedMesh>(null!), water = useRef<THREE.Mesh>(null!), wm = useMemo(() => new THREE.MeshStandardMaterial({ color: '#cfeeff', transparent: true, opacity: 0.72, roughness: 0.15, depthWrite: false, emissive: '#ff6a00', emissiveIntensity: 0 }), []);
  const A = useMemo(() => new THREE.Color('#d8f1ff'), []), B = useMemo(() => new THREE.Color('#ff8a14'), []);
  const prof = useMemo(() => { const p: THREE.Vector2[] = [[0, 0], [0.62, 0], [0.68, 0.06], [0.84, 2.2], [0.79, 2.2], [0.63, 0.14], [0, 0.14]].map(([x, y]) => new THREE.Vector2(x, y)); return new THREE.LatheGeometry(p, 56); }, []);
  const slice = useMemo(() => mat('#ffffff', { r: 0.6, map: paint(256, 256, (g) => { g.fillStyle = '#ff8a1f'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fff0d2'; g.beginPath(); g.arc(128, 128, 116, 0, 7); g.fill(); g.fillStyle = '#ffa53a'; for (let i = 0; i < 9; i++) { g.save(); g.translate(128, 128); g.rotate((i / 9) * 6.283); g.beginPath(); g.moveTo(0, -12); g.arc(0, 0, 104, -1.571 - 0.29, -1.571 + 0.29); g.closePath(); g.fill(); g.restore(); } }) }), []);
  useTick((st) => {
    const a = act.current!.t, t = st.clock.elapsedTime, on = a < 7, k = on ? soft(seg(a, 0.7, 2.8)) * (1 - soft(seg(a, 6, 7))) : 0, fall = seg(a, 0, 0.55);
    wm.color.lerpColors(A, B, k); wm.opacity = 0.6 + k * 0.36; wm.emissiveIntensity = k * 0.5;
    tab.current.position.set(0, on ? (a < 0.55 ? 3.15 - fall * fall * 1.5 : 1.65 - soft(seg(a, 0.55, 1.5)) * 1.28 + Math.sin(a * 6) * 0.03) : 3.15 + Math.sin(t * 1.6) * 0.08, 0); tab.current.rotation.set(0.5 + (on ? a * 2 * (1 - seg(a, 1, 2)) : Math.sin(t) * 0.2), t * 0.6, 0.2); tab.current.scale.setScalar(on ? Math.max(0.0001, 1 - soft(seg(a, 1.2, 4))) : 1); if (a > 6.3 && a < 7) tab.current.scale.setScalar(outBack(seg(a, 6.3, 6.9))), tab.current.position.y = 3.15;
    const fz = on ? seg(a, 0.6, 1) * (1 - seg(a, 4.8, 6)) : 0.12;
    for (let i = 0; i < N; i++) { const b = hash(i), u = (t * (0.35 + b * 0.5) + hash(i + 7)) % 1, th = i * 2.4 + t * 0.6, R = (0.08 + hash(i + 3) * 0.5) * (0.4 + u * 0.7), out = u > 0.86 && on ? (u - 0.86) * 2.2 : 0; O.position.set(Math.cos(th) * R, 0.24 + Math.min(u, 0.86) * 1.75 + out, Math.sin(th) * R); O.scale.setScalar(i / N < fz ? 0.03 + b * 0.055 : 0.0001); O.rotation.set(0, 0, 0); O.updateMatrix(); bub.current.setMatrixAt(i, O.matrix); }
    bub.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <group>
      <Island c="#ffc4d6" side="#e2487c" />
      <mesh ref={water} geometry={geo('wat', () => new THREE.CylinderGeometry(0.75, 0.62, 1.62, 48))} material={wm} position-y={0.96} renderOrder={1} />
      <instancedMesh ref={bub} args={[geo('bub', () => new THREE.SphereGeometry(1, 12, 10)), mat('#ffffff', { r: 0.1, e: 0.35 }), N]} frustumCulled={false} />
      <mesh geometry={prof} material={mat('#ffffff', { r: 0.04, o: 0.26, side: THREE.DoubleSide })} renderOrder={2} castShadow />
      <Ring a={[0.815, 0.028]} m={mat('#ffffff', { r: 0.08, o: 0.7 })} rotation-x={Math.PI / 2} position-y={2.2} still renderOrder={3} />
      <group ref={tab}><Tablet s={1.05} /></group>
      <Bake k="tube" position={[-1.36, 0, -0.42]} rotation-y={-0.12}><mesh geometry={geo('tubeg', () => new THREE.CylinderGeometry(0.36, 0.36, 1.75, 40, 1, true, -Math.PI / 2))} material={can} position-y={0.9} castShadow receiveShadow /><Cyl a={[0.35, 0.35, 0.04]} m={mat('#ff8a1f', { r: 0.5 })} position-y={0.02} still /><Cyl a={[0.4, 0.4, 0.28]} m={mat('#ff8a1f', { r: 0.4 })} position-y={1.88} /><Cyl a={[0.34, 0.4, 0.07]} m={mat('#ffa24a', { r: 0.4 })} position-y={2.05} /></Bake>
      <group position={[-1.3, 0.12, 0.55]}><Tablet /><Tablet position={[0.08, 0.2, 0.03]} rotation-y={0.8} /><Tablet position={[0.55, -0.02, 0.42]} rotation-y={0.3} /></group>
      {[[1.25, 0.42, 0.3, -0.35], [1.42, 0.36, -0.4, 0.4]].map(([x, y, z, r], i) => <group key={i} position={[x, y, z]} rotation={[Math.PI / 2 - 0.25, 0, r]}><Cyl a={[0.42, 0.42, 0.12]} m={mat('#ff8a1f', { r: 0.6 })} /><mesh geometry={geo('sl', () => new THREE.CircleGeometry(0.4, 40))} material={slice} rotation-x={-Math.PI / 2} position-y={0.063} /></group>)}
    </group>
  );
}

/* ---------- Shine Society: from dusty to spotless */
function Shine({ act }: WorldProps) {
  const h = useRef<THREE.Group>(null!), broom = useRef<THREE.Group>(null!), im = useRef<THREE.InstancedMesh>(null!), st4 = useRef<(THREE.Mesh | null)[]>([]), dust = useRef<THREE.InstancedMesh>(null!), clean = useRef(1), sign = useRef<THREE.Group>(null!);
  const offer = useMemo(() => mat('#ffffff', { r: 0.6, map: priced() }), []);
  const lit = useMemo(() => new THREE.MeshStandardMaterial({ color: '#ffdf7e', emissive: '#ffc53a', emissiveIntensity: 0.6, roughness: 0.4 }), []);
  useTick((s) => {
    const a = act.current!.t, t = s.clock.elapsedTime, on = a < 5, dirt = on ? 1 - soft(seg(a, 0.6, 2)) : 0; clean.current = 1 - dirt;
    lit.emissiveIntensity = 0.1 + (1 - dirt) * 0.75; h.current.scale.y = on && a > 2 ? 1 + Math.sin((a - 2) * 9) * 0.05 * Math.max(0, 1 - (a - 2)) : 1;
    const p = seg(a, 0.3, 2.1); broom.current.visible = true; broom.current.position.set(on && a < 2.3 ? Math.cos(p * 6.28 + 0.6) * 1.45 : 1.45, 0.02, on && a < 2.3 ? Math.sin(p * 6.28 + 0.6) * 1.25 : 0.8); broom.current.rotation.set(0.1, -p * 6.28, on && a < 2.3 ? Math.sin(a * 16) * 0.28 : 0.16);
    for (let i = 0; i < 46; i++) { const b = hash(i), c = hash(i + 9), u = on ? c01((a - 0.5 - b * 1.6) / 2.2) : 0, th = i * 2.4; O.position.set(Math.cos(th) * (0.7 + c * 0.9), 0.15 + u * (1.7 + b * 1.3), Math.sin(th) * (0.7 + c * 0.7)); O.scale.setScalar(u > 0 && u < 1 ? Math.sin(u * 3.14) * (0.07 + b * 0.13) : 0.0001); O.updateMatrix(); im.current.setMatrixAt(i, O.matrix); } im.current.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < 40; i++) { const th = i * 2.4, R = 0.95 + hash(i + 4) * 0.75, hi = i % 4 === 0; O.position.set(hi ? (hash(i) - 0.5) * 1.3 : Math.cos(th) * R, hi ? 1.25 + (0.5 - Math.abs(hash(i) - 0.5)) * 1.0 : 0.04, hi ? 0.5 : Math.sin(th) * R * 0.95); const k = dirt > 0 ? soft(c01(dirt * 1.6 - hash(i + 2) * 0.6)) : 0; O.scale.setScalar(Math.max(0.0001, k * (0.1 + hash(i + 8) * 0.1))); O.updateMatrix(); dust.current.setMatrixAt(i, O.matrix); } dust.current.instanceMatrix.needsUpdate = true;
    const pop = on ? outBack(seg(a, 2.1, 2.6)) * (a > 2.1 ? 1 : 0) : 1; sign.current.scale.setScalar(Math.max(0.0001, pop)); sign.current.rotation.z = Math.sin(t * 1.5) * 0.02;
    st4.current.forEach((m, i) => { if (!m) return; const q = (t * 0.55 + i * 0.29) % 1; m.scale.setScalar(Math.sin(q * 3.14) ** 2 * (1 - dirt) + 0.0001); m.rotation.z = q * 1.5; });
  });
  return (
    <group>
      <Island c="#7ddb8a" side="#3f9f63" />
      <Box a={[0.44, 0.04, 1.1]} rd={0.015} m={mat('#fff3da', { r: 0.9 })} position={[0, 0.02, 1.1]} still />
      <group ref={h}><House lit={lit} position={[0, 0, -0.25]} scale={1.22} /></group>
      {[[-1.45, 0.55, 0.34], [-1.2, -0.85, 0.42], [1.35, -0.75, 0.38]].map(([x, z, s], i) => <Bake k={`tree${i}`} key={i} position={[x, 0, z]}><Cyl a={[0.05, 0.06, 0.4]} n={10} m={mat('#8a5a34')} position-y={0.2} /><Ball a={s} m={mat('#2fae6a', { r: 0.8, flat: true })} n={9} position-y={0.4 + s * 0.7} /></Bake>)}
      <group ref={sign} position={[-0.95, 0, 1.15]} rotation-y={0.3}><Bake k="offer"><Cyl a={[0.035, 0.035, 0.6]} n={10} m={mat('#b0713a', { r: 0.8 })} position-y={0.3} /><Box a={[0.98, 0.66, 0.06]} rd={0.05} m={mat('#ff5a8a')} position-y={0.82} /><mesh geometry={geo('offerp', () => new THREE.PlaneGeometry(0.9, 0.6))} material={offer} position={[0, 0.82, 0.034]} /></Bake></group>
      <group ref={broom}><Bake k="broom"><Cyl a={[0.03, 0.03, 1.5]} n={10} m={mat('#ffb25a')} position-y={1.05} /><Box a={[0.4, 0.1, 0.16]} rd={0.04} m={mat('#ff5a8a')} position-y={0.34} /><Box a={[0.38, 0.28, 0.12]} rd={0.03} m={mat('#ffe27a', { r: 0.9 })} position-y={0.16} /></Bake></group>
      <instancedMesh ref={im} args={[geo('sb', () => new THREE.SphereGeometry(1, 16, 12)), mat('#ffffff', { r: 0.05, o: 0.55 }), 46]} frustumCulled={false} />
      <instancedMesh ref={dust} args={[geo('ds', () => new THREE.IcosahedronGeometry(1, 0)), mat('#8a7a68', { r: 1, flat: true }), 40]} frustumCulled={false} />
      {[[-1.25, 2.2, 0.4], [1.3, 1.9, 0.3], [0.7, 2.75, 0], [-0.7, 2.7, -0.3], [1.0, 0.95, 0.95]].map((p, i) => <mesh key={i} ref={(m) => { st4.current[i] = m; }} geometry={starGeo(0.26, 0.07, 4, 0.02)} material={mat('#fffbe0', { e: 0.8 })} position={p as [number, number, number]} />)}
    </group>
  );
}

/* ---------- AutoPost: a robot with a printing press */
function AutoPost({ act }: WorldProps) {
  const roll = useRef<(THREE.Group | null)[]>([]), pg = useRef<(THREE.Group | null)[]>([]), head = useRef<THREE.Group>(null!), eye = useRef<(THREE.Mesh | null)[]>([]), arm = useRef<(THREE.Group | null)[]>([]);
  const m = useMemo(() => [newsTex(), chartTex(), statsTex()].map((map) => mat('#ffffff', { r: 0.8, map })), []);
  useTick((st) => {
    const a = act.current!.t, t = st.clock.elapsedTime, on = a < 4.6;
    roll.current.forEach((g, i) => { if (g) g.rotation.x = (i % 2 ? -1 : 1) * (t * 0.8 + (on ? a * 9 : 0)); });
    head.current.position.y = 2.42 + Math.sin(t * 2) * 0.02 + (on ? Math.abs(Math.sin(a * 12)) * 0.05 : 0); head.current.rotation.set(0.05, Math.sin(t * 0.8) * 0.25, on ? Math.sin(a * 9) * 0.05 : 0);
    const bl = (t % 3.4) < 0.12 ? 0.12 : 1; eye.current.forEach((e) => { if (e) e.scale.y = bl; });
    arm.current.forEach((g, i) => { if (g) g.rotation.x = -0.5 + Math.sin(t * 1.4 + i * 3) * 0.1 - (on ? Math.abs(Math.sin(a * 6 + i * 1.57)) * 0.9 : 0); });
    pg.current.forEach((g, i) => { if (!g) return; const k = on ? seg(a, 0.2 + i * 0.42, 1.5 + i * 0.42) : 0, out = c01(k * 2), fly = soft(c01(k * 2 - 1)), end = on ? 1 - soft(seg(a, 4, 4.5)) : 0; g.visible = k > 0 && end > 0; g.position.set((i - 2.5) * 0.52 * fly, 0.72 + Math.sin(fly * 3.14) * 0.9 - fly * 0.05 + (i % 2) * 0.55 * fly, 0.62 + out * 0.55 + fly * 0.35); g.rotation.set(-1.25 + fly * 1.1, (2.5 - i) * 0.12 * fly, (hash(i) - 0.5) * 0.35 * fly); g.scale.setScalar((0.35 + out * 0.65) * Math.max(0.001, end)); });
  });
  const blue = mat('#2b56ff', { r: 0.32 }), white = mat('#ffffff', { r: 0.35 }), dark = mat('#1a1440', { r: 0.3 });
  return (
    <group>
      <Island c="#ffa38a" side="#d93f20" />
      <group position-z={-0.25}>
        <Bake k="press"><Box a={[1.9, 1.3, 1.05]} rd={0.18} m={blue} position-y={0.75} /><Box a={[1.55, 0.36, 0.2]} rd={0.08} m={dark} position={[0, 0.78, 0.5]} still />{['#ffc53a', '#2fe09a', '#ff5a8a'].map((c, i) => <Cyl key={c} a={[0.085, 0.085, 0.08]} m={mat(c, { e: 0.25 })} rotation-x={Math.PI / 2} position={[-0.55 + i * 0.26, 1.2, 0.53]} />)}
        <Cyl a={[0.16, 0.2, 0.36]} m={white} position-y={1.52} /></Bake>
        {[0.93, 0.63].map((y, i) => <group key={y} ref={(g) => { roll.current[i] = g; }} position={[0, y, 0.56]}><Bake k="roller" rotation-z={Math.PI / 2}><Cyl a={[0.13, 0.13, 1.42]} m={white} />{[0, 1, 2, 3].map((k) => <Box key={k} a={[0.035, 1.3, 0.035]} rd={0.01} m={mat('#ff5a3c')} position={[Math.cos(k * 1.571) * 0.125, 0, Math.sin(k * 1.571) * 0.125]} still />)}</Bake></group>)}
        <group ref={head} position-y={2.42}>
          <Bake k="head"><Box a={[1.35, 0.95, 0.85]} rd={0.26} m={white} position-y={-0.28} /><Box a={[1.08, 0.62, 0.1]} rd={0.05} m={dark} position={[0, -0.28, 0.41]} still /><mesh geometry={geo('smile', () => new THREE.TorusGeometry(0.11, 0.022, 8, 20, Math.PI))} material={mat('#5cf2ff', { e: 1.3 })} position={[0, -0.4, 0.47]} rotation-z={Math.PI} />
          <Cyl a={[0.025, 0.025, 0.3]} n={10} m={dark} position-y={0.32} /><Ball a={0.09} m={mat('#ffc53a', { e: 0.6 })} position-y={0.5} />{[-0.72, 0.72].map((x) => <Cyl key={x} a={[0.16, 0.16, 0.12]} m={blue} rotation-z={Math.PI / 2} position={[x, -0.28, 0]} />)}</Bake>
          {[-0.25, 0.25].map((x, i) => <mesh key={x} ref={(e) => { eye.current[i] = e; }} geometry={geo('eye', () => new THREE.CapsuleGeometry(0.075, 0.12, 6, 14))} material={mat('#5cf2ff', { e: 1.3 })} position={[x, -0.24, 0.47]} />)}
        </group>
        {[-1, 1].map((s, i) => <group key={s} ref={(g) => { arm.current[i] = g; }} position={[s * 1.06, 1.15, 0]}><Bake k="arm"><Ball a={0.15} m={white} /><Cyl a={[0.07, 0.07, 0.62]} m={white} position-y={-0.34} /><Ball a={0.13} m={mat('#ffc53a')} position-y={-0.68} /></Bake></group>)}
      </group>
      {Array.from({ length: 6 }, (_, i) => <group key={i} ref={(g) => { pg.current[i] = g; }}><Bake k={`npage${i % 3}`}><Box a={[0.62, 0.83, 0.02]} rd={0.008} m={white} /><mesh geometry={geo('npg', () => new THREE.PlaneGeometry(0.6, 0.8))} material={m[i % 3]} position-z={0.012} /></Bake></group>)}
    </group>
  );
}

export const WORLDS: Record<string, { C: (p: WorldProps) => React.ReactNode; s: number; y: number; ry: number; rx: number }> = {
  cryptora: { C: Cryptora, s: 0.98, y: -1.35, ry: -0.35, rx: 0.2 }, bouncer: { C: Bouncer, s: 0.76, y: -0.95, ry: 0.42, rx: 0.42 }, unpass: { C: Kitchen, s: 0.9, y: -1.38, ry: -0.12, rx: 0.16 }, laserblitz: { C: LaserBlitz, s: 0.86, y: -1.2, ry: -0.48, rx: 0.34 },
  autoforward: { C: AutoForward, s: 0.95, y: -1.15, ry: 0.35, rx: 0.32 }, jyotara: { C: Jyotara, s: 1, y: -1.15, ry: 0, rx: 0.42 }, sillage: { C: Sillage, s: 0.98, y: -1.35, ry: 0.1, rx: 0.12 }, rugguard: { C: RugGuard, s: 1, y: -0.95, ry: -0.35, rx: 0.5 },
  cryptotax: { C: CryptoTax, s: 1, y: -1.25, ry: 0.25, rx: 0.3 }, dewra: { C: Dewra, s: 0.95, y: -1.4, ry: 0.2, rx: 0.18 }, shine: { C: Shine, s: 0.98, y: -1.2, ry: -0.45, rx: 0.28 }, autopost: { C: AutoPost, s: 0.92, y: -1.35, ry: -0.3, rx: 0.16 },
};
