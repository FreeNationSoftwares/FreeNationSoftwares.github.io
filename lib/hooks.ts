'use client';

import { useEffect, useRef, useState } from 'react';

/* true while the element is on (or near) the screen — used to pause 3D canvases */
export function useInView<T extends HTMLElement>(margin = '150px', initial = false) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(initial);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [margin]);
  return { ref, inView };
}

/* phones, touch devices and weak CPUs get the light mode (no heavy WebGL) */
export function useLowPower() {
  const [low, setLow] = useState<boolean | null>(null);
  useEffect(() => {
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const small = window.innerWidth < 860;
    const weak = (navigator.hardwareConcurrency || 8) <= 4;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setLow(coarse || small || weak || reduce);
  }, []);
  return low;
}

