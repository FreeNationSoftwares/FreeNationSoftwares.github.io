'use client';

import { useEffect, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { playSound, store } from '@/lib/hooks';

/* ---------- Boot screen (home only, ~1s) ---------- */
export function Boot() {
  const [lines, setLines] = useState<string[]>([]);
  const [gone, setGone] = useState(false);
  useEffect(() => {
    const seq = ['FreeNation OS 3.0', 'loading products ........ 12', 'starting bots ........... online', 'status .................. open for work'];
    const t: any[] = [];
    seq.forEach((s, i) => t.push(setTimeout(() => setLines((l) => [...l, s]), 120 + i * 160)));
    t.push(setTimeout(() => setGone(true), 1050));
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

/* ---------- Split text: each letter reacts on hover ---------- */
export function Split({ text }: { text: string }) {
  return (
    <span className="split" aria-label={text}>
      {text.split(/(\s+)/).map((w, wi) =>
        /^\s+$/.test(w) ? ' ' : (
          <span key={wi} className="wd" aria-hidden="true">
            {w.split('').map((c, i) => (<span key={i} className="ch">{c}</span>))}
          </span>
        ))}
    </span>
  );
}

/* ---------- Menu bar with theme + sound toggles ---------- */
export function MenuBar() {
  const [time, setTime] = useState('');
  const [dark, setDark] = useState(false);
  const [sound, setSound] = useState(false);
  useEffect(() => {
    const f = () => setTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    f();
    const i = setInterval(f, 15000);
    const d = store('fn-theme') === 'dark';
    const s = store('fn-sound') === 'on';
    setDark(d); setSound(s);
    document.documentElement.dataset.theme = d ? 'dark' : 'light';
    document.documentElement.dataset.sound = s ? 'on' : 'off';
    return () => clearInterval(i);
  }, []);
  const toggleTheme = () => {
    const d = !dark; setDark(d);
    document.documentElement.dataset.theme = d ? 'dark' : 'light';
    store('fn-theme', d ? 'dark' : 'light');
    playSound('click');
  };
  const toggleSound = () => {
    const s = !sound; setSound(s);
    document.documentElement.dataset.sound = s ? 'on' : 'off';
    store('fn-sound', s ? 'on' : 'off');
    playSound('click');
  };
  return (
    <header className="menubar">
      <a href="/" className="mb-logo"><b>F</b>FreeNation Softwares</a>
      <nav>
        <a href="/#work">Work</a>
        <a href="/#desktop">Desktop</a>
        <a href="/#crypto">Crypto</a>
        <a href="/#services">Services</a>
        <a href="/#quote">Quote</a>
        <a href="/#contact">Contact</a>
      </nav>
      <div className="mb-r">
        <button className="mb-tg" onClick={toggleSound} aria-label="Toggle sound" title="Sound">{sound ? '🔊' : '🔈'}</button>
        <button className="mb-tg" onClick={toggleTheme} aria-label="Toggle dark mode" title="Theme">{dark ? '☀️' : '🌙'}</button>
        <span className="mb-av"><i />Available</span>
        <span className="mono mb-time">{time}</span>
      </div>
    </header>
  );
}

/* ---------- Custom cursor + hero liquid blob (desktop only) ---------- */
export function Cursor() {
  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const el = document.querySelector('.cursor') as HTMLElement;
    const blob = document.querySelector('.blob') as HTMLElement | null;
    const xTo = gsap.quickTo(el, 'x', { duration: 0.3, ease: 'power3' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.3, ease: 'power3' });
    const bx = blob ? gsap.quickTo(blob, 'x', { duration: 1.4, ease: 'power3' }) : null;
    const by = blob ? gsap.quickTo(blob, 'y', { duration: 1.4, ease: 'power3' }) : null;
    const mv = (e: PointerEvent) => { xTo(e.clientX); yTo(e.clientY); bx?.(e.clientX - 300); by?.(e.clientY - 300 + window.scrollY); };
    const ov = (e: Event) => el.classList.toggle('cursor-big', !!(e.target as HTMLElement).closest('a,button,.win-bar'));
    window.addEventListener('pointermove', mv, { passive: true });
    window.addEventListener('pointerover', ov, { passive: true });
    return () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerover', ov); };
  }, []);
  return <div className="cursor" />;
}

/* ---------- Smooth scroll, reveals, wipes, magnetic buttons ---------- */
export function Motion({ home = true }: { home?: boolean }) {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const touch = window.matchMedia('(pointer: coarse)').matches;
    let lenis: Lenis | null = null;
    const raf = (t: number) => lenis?.raf(t * 1000);
    if (!reduce && !touch) {
      lenis = new Lenis({ lerp: 0.12, wheelMultiplier: 1 });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
    }
    // in-page anchors (#x and /#x on the home page)
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest('a') as HTMLAnchorElement | null;
      if (!a) return;
      const href = a.getAttribute('href') || '';
      const hash = href.startsWith('#') ? href : href.startsWith('/#') && location.pathname === '/' ? href.slice(1) : null;
      if (!hash) return;
      const target = document.querySelector(hash) as HTMLElement | null;
      if (!target) return;
      e.preventDefault();
      playSound('click');
      if (lenis) lenis.scrollTo(target, { offset: -40 }); else target.scrollIntoView({ behavior: 'smooth' });
    };
    document.addEventListener('click', onClick);

    // magnetic buttons
    const mags: (() => void)[] = [];
    if (!touch) {
      document.querySelectorAll<HTMLElement>('.btn, .dock > *, .mb-tg').forEach((b) => {
        const x = gsap.quickTo(b, 'x', { duration: 0.4, ease: 'power3' });
        const y = gsap.quickTo(b, 'y', { duration: 0.4, ease: 'power3' });
        const mv = (e: PointerEvent) => { const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * 0.3); y((e.clientY - r.top - r.height / 2) * 0.35); };
        const lv = () => { x(0); y(0); };
        b.addEventListener('pointermove', mv); b.addEventListener('pointerleave', lv);
        mags.push(() => { b.removeEventListener('pointermove', mv); b.removeEventListener('pointerleave', lv); });
      });
    }

    const ctx = gsap.context(() => {
      if (reduce) return;
      const d = home ? 1.1 : 0.1;
      gsap.from('.h-line > span', { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: 0.08, delay: d });
      gsap.from('.hero-fade', { opacity: 0, y: 20, duration: 1, ease: 'power3.out', stagger: 0.1, delay: d + 0.35 });
      gsap.utils.toArray<HTMLElement>('.reveal').forEach((el) =>
        gsap.from(el, { opacity: 0, y: 50, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } }),
      );
      gsap.utils.toArray<HTMLElement>('.wipe').forEach((el) =>
        gsap.fromTo(el, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%', once: true } }),
      );
      gsap.utils.toArray<HTMLElement>('.w-row').forEach((el) =>
        gsap.from(el, { opacity: 0, x: -40, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 94%', once: true } }),
      );
      if (document.querySelector('.big-marq'))
        gsap.to('.big-marq-in', { xPercent: -50, ease: 'none', scrollTrigger: { trigger: '.big-marq', scrub: 1, start: 'top bottom', end: 'bottom top' } });
      if (document.querySelector('#services'))
        gsap.from('.svc-n', { textContent: 0, duration: 1.2, snap: { textContent: 1 }, scrollTrigger: { trigger: '#services', start: 'top 70%', once: true } });
      gsap.utils.toArray<HTMLElement>('.sec-band').forEach((el) =>
        gsap.fromTo(el, { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left', ease: 'none', scrollTrigger: { trigger: el, start: 'top 90%', end: 'top 40%', scrub: true } }),
      );
    });

    return () => {
      ctx.revert(); mags.forEach((f) => f()); document.removeEventListener('click', onClick);
      if (lenis) { gsap.ticker.remove(raf); lenis.destroy(); }
    };
  }, [home]);
  return null;
}
