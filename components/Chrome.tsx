'use client';

import { useEffect, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/* ---------- Boot screen ---------- */
export function Boot() {
  const [lines, setLines] = useState<string[]>([]);
  const [gone, setGone] = useState(false);
  useEffect(() => {
    const seq = ['FreeNation OS 2.6', 'loading products ........ 7', 'starting bots ........... online', 'status .................. open for work'];
    const t: any[] = [];
    seq.forEach((s, i) => t.push(setTimeout(() => setLines((l) => [...l, s]), 180 + i * 220)));
    t.push(setTimeout(() => setGone(true), 1400));
    return () => t.forEach(clearTimeout);
  }, []);
  return (
    <div className={`boot ${gone ? 'boot-out' : ''}`} onClick={() => setGone(true)}>
      <div className="boot-in">
        <div className="boot-logo">F</div>
        {lines.map((l) => <div key={l} className="mono">{l}</div>)}
        <div className="boot-bar"><i /></div>
      </div>
    </div>
  );
}

/* ---------- Menu bar ---------- */
export function MenuBar() {
  const [time, setTime] = useState('');
  useEffect(() => {
    const f = () => setTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    f();
    const i = setInterval(f, 15000);
    return () => clearInterval(i);
  }, []);
  return (
    <header className="menubar">
      <a href="#top" className="mb-logo"><b>F</b>FreeNation Softwares</a>
      <nav>
        <a href="#work">Work</a>
        <a href="#desktop">Desktop</a>
        <a href="#services">Services</a>
        <a href="#quote">Quote</a>
        <a href="#contact">Contact</a>
      </nav>
      <div className="mb-r">
        <span className="mb-av"><i />Available</span>
        <span className="mono">{time}</span>
      </div>
    </header>
  );
}

/* ---------- Custom cursor ---------- */
export function Cursor() {
  useEffect(() => {
    const el = document.querySelector('.cursor') as HTMLElement;
    if (!el) return;
    const xTo = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3' });
    const mv = (e: PointerEvent) => { xTo(e.clientX); yTo(e.clientY); };
    const ov = (e: Event) => {
      const t = (e.target as HTMLElement).closest('a,button,.win-bar');
      el.classList.toggle('cursor-big', !!t);
    };
    window.addEventListener('pointermove', mv);
    window.addEventListener('pointerover', ov);
    return () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerover', ov); };
  }, []);
  return <div className="cursor" />;
}

/* ---------- Smooth scroll + reveal animations ---------- */
export function Motion() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let lenis: Lenis | null = null;
    const raf = (t: number) => lenis?.raf(t * 1000);
    if (!reduce) {
      lenis = new Lenis({ lerp: 0.1 });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
      document.querySelectorAll('a[href^="#"]').forEach((a) =>
        a.addEventListener('click', (e) => {
          const id = (a as HTMLAnchorElement).getAttribute('href')!;
          const target = id === '#top' ? 0 : (document.querySelector(id) as HTMLElement);
          if (target === null) return;
          e.preventDefault();
          lenis!.scrollTo(target as any, { offset: -40 });
        }),
      );
    }

    const ctx = gsap.context(() => {
      gsap.from('.h-line > span', { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: 0.08, delay: 1.45 });
      gsap.from('.hero-fade', { opacity: 0, y: 20, duration: 1, ease: 'power3.out', stagger: 0.1, delay: 1.8 });
      gsap.utils.toArray<HTMLElement>('.reveal').forEach((el) =>
        gsap.from(el, { opacity: 0, y: 50, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 85%' } }),
      );
      gsap.utils.toArray<HTMLElement>('.w-row').forEach((el, i) =>
        gsap.from(el, { opacity: 0, x: -40, duration: 0.8, ease: 'power3.out', delay: i * 0.03, scrollTrigger: { trigger: el, start: 'top 92%' } }),
      );
      gsap.to('.big-marq-in', { xPercent: -50, ease: 'none', scrollTrigger: { trigger: '.big-marq', scrub: 1, start: 'top bottom', end: 'bottom top' } });
      gsap.from('.svc-n', { textContent: 0, duration: 1, snap: { textContent: 1 }, scrollTrigger: { trigger: '#services', start: 'top 70%' } });
    });

    return () => { ctx.revert(); if (lenis) { gsap.ticker.remove(raf); lenis.destroy(); } };
  }, []);
  return null;
}
