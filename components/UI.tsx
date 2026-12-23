'use client';

import { useEffect, useState } from 'react';
import { EMAIL, GITHUB } from '@/lib/projects';

/* scroll reveals + card spotlight + solid nav — one light listener set, no animation libraries */
export function Effects() {
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }),
      { rootMargin: '0px 0px -8% 0px' },
    );
    const watch = () => document.querySelectorAll('.rv:not(.in)').forEach((el) => io.observe(el));
    watch();
    const mo = new MutationObserver(watch);
    mo.observe(document.body, { childList: true, subtree: true });

    const move = (e: PointerEvent) => {
      const c = (e.target as HTMLElement).closest?.('.card') as HTMLElement | null;
      if (!c) return;
      const r = c.getBoundingClientRect();
      c.style.setProperty('--x', `${e.clientX - r.left}px`);
      c.style.setProperty('--y', `${e.clientY - r.top}px`);
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => { io.disconnect(); mo.disconnect(); window.removeEventListener('pointermove', move); };
  }, []);
  return null;
}

export function Nav() {
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const f = () => setSolid(window.scrollY > 20);
    f();
    window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);
  return (
    <header className={`nav ${solid ? 'solid' : ''}`}>
      <div className="wrap nav-in">
        <a href="/" className="logo"><i>F</i>FreeNation Softwares</a>
        <nav className="nav-l">
          <a href="/#work">Work</a>
          <a href="/#crypto">Crypto</a>
          <a href="/#services">Services</a>
          <a href="/#process">Process</a>
          <a href="/#quote">Pricing</a>
          <a href="/#faq">FAQ</a>
        </nav>
        <a href="/#contact" className="btn btn-p">Start a project</a>
      </div>
    </header>
  );
}

export function CTA() {
  const [copied, setCopied] = useState(false);
  const copy = () => navigator.clipboard?.writeText(EMAIL).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); });
  return (
    <section id="contact" className="sec">
      <div className="wrap">
        <div className="card cta rv">
          <span className="eyebrow">Let&apos;s build</span>
          <h2 className="h2 grad">Have an idea? Let&apos;s ship it.</h2>
          <p className="lead">Tell me what you want to build. You get a clear plan and a fixed quote within 24 hours.</p>
          <div className="cta-b">
            <a className="btn btn-p" href={`mailto:${EMAIL}?subject=New%20project%20inquiry`}>Email me</a>
            {/* TODO: Telegram / Fiverr / Upwork links */}
            <a className="btn btn-g" href="/#quote">Get an estimate</a>
          </div>
          <button className="copy" onClick={copy}>{copied ? '✓ copied' : `${EMAIL} · click to copy`}</button>
        </div>
      </div>
      <footer className="wrap foot">
        <span>© {new Date().getFullYear()} FreeNation Softwares</span>
        <div className="foot-l">
          <a href={GITHUB} target="_blank" rel="noopener">GitHub</a>
          <a href="/#work">Work</a>
          <a href="/#quote">Pricing</a>
        </div>
      </footer>
    </section>
  );
}
