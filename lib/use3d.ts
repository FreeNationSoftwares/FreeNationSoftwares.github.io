import { useCallback, useEffect, useRef, useState } from 'react';
import { canGL, fonts } from './ready';

/* on: show the canvas. ready: it has drawn. off: 3D is not possible here, pictures take over.
   Phones sometimes take the graphics context away; then the canvas is rebuilt, twice at most. */
export function use3d() {
  const [on, setOn] = useState(false), [ready, setReady] = useState(false), [off, setOff] = useState(false), tries = useRef(0), dead = useRef(false);
  const start = useCallback(() => { if (canGL()) fonts().then(() => { if (!dead.current) setOn(true); }); else setOff(true); }, []);
  useEffect(() => { dead.current = false; start(); return () => { dead.current = true; }; }, [start]);
  const fail = useCallback(() => { setReady(false); setOn(false); setOff(true); }, []);
  const lost = useCallback(() => { setReady(false); setOn(false); if (++tries.current > 2) { setOff(true); return; } setTimeout(() => { if (!dead.current) start(); }, 900); }, [start]);
  const done = useCallback(() => setReady(true), []);
  return { on, ready, off, fail, lost, done };
}
