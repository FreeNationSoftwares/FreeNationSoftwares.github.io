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

/* tiny synthesized UI sounds (no audio files) */
let ctx: AudioContext | null = null;
export function playSound(kind: 'open' | 'close' | 'click') {
  try {
    if (document.documentElement.dataset.sound !== 'on') return;
    ctx ??= new (window.AudioContext || (window as any).webkitAudioContext)();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    const f = kind === 'open' ? 660 : kind === 'close' ? 330 : 520;
    o.type = 'sine';
    o.frequency.setValueAtTime(f, ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(kind === 'close' ? f * 0.6 : f * 1.5, ctx.currentTime + 0.08);
    g.gain.setValueAtTime(0.06, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.12);
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.13);
  } catch {}
}

export function store(key: string, value?: string) {
  try {
    if (value === undefined) return localStorage.getItem(key);
    localStorage.setItem(key, value);
  } catch {}
  return null;
}
