'use client';

import { useEffect } from 'react';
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
export const startDpr = () => Math.min(devicePixelRatio || 1, innerWidth < 760 ? 1.6 : 1.75);

