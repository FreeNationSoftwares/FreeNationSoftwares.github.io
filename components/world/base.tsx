'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';

/* one studio light set-up for the whole site */
export function Studio({ shadows }: { shadows: boolean }) {
  return (
    <>
      <hemisphereLight args={['#ffffff', '#8078b0', 0.55]} />
      <directionalLight position={[3.4, 6.5, 5.2]} intensity={2.65} castShadow={shadows} shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} shadow-normalBias={0.03} shadow-radius={5}><orthographicCamera attach="shadow-camera" args={[-4.4, 4.4, 4.4, -4.4, 0.5, 18]} /></directionalLight>
      <directionalLight position={[-5, 2.5, -2]} intensity={0.9} />
      <Environment resolution={128} frames={1}>
        <color attach="background" args={['#6f6c84']} />
        <Lightformer form="rect" intensity={3.4} position={[0, 5, 1]} rotation-x={Math.PI / 2} scale={[8, 5, 1]} />
        <Lightformer form="rect" intensity={2.2} position={[-6, 1.5, 2]} rotation-y={Math.PI / 2} scale={[5, 4, 1]} />
        <Lightformer form="rect" intensity={1.8} position={[6, 1, 3]} rotation-y={-Math.PI / 2} scale={[3, 5, 1]} />
      </Environment>
    </>
  );
}

/* the browser may take the graphics context away (long time in the background, low memory) */
export function Guard({ onLost }: { onLost: () => void }) {
  const gl = useThree((s) => s.gl);
  useEffect(() => { const e = gl.domElement; e.addEventListener('webglcontextlost', onLost); return () => e.removeEventListener('webglcontextlost', onLost); }, [gl, onLost]);
  return null;
}

/* `flat` colours: neutral tone mapping keeps the brand colours true */
export const GL = { antialias: true, powerPreference: 'high-performance' as const, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 1 };

/* How much this device can draw, from 3 (everything) to 0. Learned while someone looks around and kept
   for a week, so the next page starts right. The kind of shadow is fixed when a page opens, because
   changing it later makes the browser rebuild every material, and that is a visible stutter. */
const PX = [0.8e6, 1.3e6, 2e6, 3.2e6], KEY = 'fn3d';
const phone = () => innerWidth < 760 || matchMedia('(pointer: coarse)').matches;
function first() {
  try { const [l, d] = JSON.parse(localStorage.getItem(KEY) ?? '[]'); if (l >= 0 && l < 3 && Date.now() - d < 6048e5) return l as number; } catch {}
  const n = navigator as Navigator & { deviceMemory?: number }; return phone() && ((n.deviceMemory ?? 8) <= 4 || (n.hardwareConcurrency ?? 8) <= 4) ? 2 : 3;
}
const dprAt = (l: number) => Math.max(0.6, Math.min(devicePixelRatio || 1, phone() ? [0.85, 1.1, 1.35, 1.6][l] : 1.75, Math.sqrt(PX[l] / (innerWidth * innerHeight))));
export function useQuality() {
  const [lv, set] = useState(first), [at] = useState(lv), was = useRef(lv);
  const drop = useCallback(() => set((l) => { was.current = l; return Math.max(0, l - 1); }), []);
  const undo = useCallback(() => set(was.current), []);
  const keep = useCallback(() => set((l) => { try { localStorage.setItem(KEY, JSON.stringify([l, Date.now()])); } catch {} return l; }), []);
  return { lv, dpr: dprAt(lv), shadows: at > 0, kind: (at > 0 ? (at > 1 ? 'soft' : 'percentage') : false) as 'soft' | 'percentage' | false, every: lv > 1 ? 2 : 3, drop, undo, keep };
}
export type Quality = ReturnType<typeof useQuality>;

/* The heartbeat of a 3D scene. Draws at most about 60 times a second: a 120 Hz phone would do double the work
   for no visible gain. When it cannot keep up it lowers the sharpness, and goes back if that did not help. */
export function Loop({ run, q, onReady, wait }: { run: boolean; q: Quality; onReady?: () => void; wait?: React.RefObject<boolean> }) {
  const { advance, gl, clock } = useThree(), Q = useRef(q), n = useRef(0), tell = useRef(onReady); Q.current = q; tell.current = onReady;
  useEffect(() => {
    if (!run) return;
    let raf = 0, last = 0, drawn = 0, k = 0, div = 1, t = clock.elapsedTime, from = 0, frames = 0, slow = 0, rest = 0, before = 0, stop = false; let gaps: number[] = [];
    gl.shadowMap.autoUpdate = false;
    const beat = (now: number) => {
      raf = requestAnimationFrame(beat); const gap = now - last; last = now; if (gap > 1 && gap < 60 && gaps.length < 90) { gaps.push(gap); if (gaps.length === 90) { gaps.sort((a, b) => a - b); div = Math.max(1, Math.floor((1000 / gaps[30] + 5) / 60)); } }
      if (++k % div) return;
      const dt = drawn ? Math.min(now - drawn, 100) : 16; if (drawn && now - drawn > 400) from = 0; drawn = now; t += dt / 1000;
      if (n.current++ % Q.current.every === 0) gl.shadowMap.needsUpdate = true;
      advance(t); if (n.current === 2) tell.current?.();
      // is it smooth? Looks at two seconds at a time, but not while things are still loading
      if (stop || wait?.current) { from = 0; return; }
      if (!from) { from = now; frames = 0; rest ||= now + 1500; return; }
      if (now < rest) { from = now; frames = 0; return; }
      frames++; if (now - from < 2000) return;
      const ms = (now - from) / frames; from = now; frames = 0;
      if (before) { if (ms > before * 0.9) { stop = true; if (ms > before * 0.97) Q.current.undo(); } else Q.current.keep(); before = 0; if (stop) return; }
      if (ms > 20.5 && Q.current.lv > 0) { if (++slow > 1) { slow = 0; before = ms; rest = now + 700; Q.current.drop(); } } else slow = 0;
    };
    raf = requestAnimationFrame(beat); return () => cancelAnimationFrame(raf);
  }, [run, advance, gl, clock, wait]);
  return null;
}
