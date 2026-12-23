'use client';

import { useEffect, useState } from 'react';
import { EMAIL, GITHUB } from '@/lib/projects';
import { Phone } from './Screens';

/* scroll reveals — one light listener set, no animation libraries */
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

    // the page takes on the colour of the project in the middle of the screen
    const seen = new Set<HTMLElement>();
    const tone = new IntersectionObserver((es) => {
      es.forEach((e) => { const el = e.target as HTMLElement; if (e.isIntersecting) seen.add(el); else seen.delete(el); });
      const el = [...seen][0];
      if (el) document.body.style.setProperty('--amb', el.dataset.tint!); else document.body.style.removeProperty('--amb');
    }, { rootMargin: '-45% 0px -45% 0px' });
    document.querySelectorAll<HTMLElement>('[data-tint]').forEach((el) => tone.observe(el));

    // the picture and title you click travel to the next page (browsers with cross-page view transitions)
    const pick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest?.<HTMLElement>('a[href^="/work/"]');
      if (!a) return;
      const shot = a.querySelector<HTMLElement>('.wide, .ph'), name = a.querySelector<HTMLElement>('h3, b');
      if (!shot || !name) return;
      document.querySelectorAll<HTMLElement>("[data-vt], .gal > :first-child .wide, .gal > :first-child .ph").forEach((el) => { el.style.viewTransitionName = 'none'; });
      shot.style.viewTransitionName = 'shot'; name.style.viewTransitionName = 'title';
    };
    document.addEventListener('click', pick);
    // cards lean towards the pointer
    let card: HTMLElement | null = null;
    const lean = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const el = (e.target as HTMLElement).closest?.<HTMLElement>('.pj, .cta, .next, .g-p') ?? null;
      if (card && card !== el) { card.style.setProperty('--px', '0'); card.style.setProperty('--py', '0'); }
      card = el;
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--px', String((e.clientX - r.left) / r.width - 0.5)); el.style.setProperty('--py', String((e.clientY - r.top) / r.height - 0.5));
    };
    document.addEventListener('pointermove', lean, { passive: true });
    // coming back with the browser's back button: drop the names again
    const back = (e: PageTransitionEvent) => { if (e.persisted) document.querySelectorAll<HTMLElement>('a[href^="/work/"] [style*="view-transition-name"]').forEach((el) => { el.style.viewTransitionName = ''; }); };
    window.addEventListener('pageshow', back);

    return () => { io.disconnect(); mo.disconnect(); tone.disconnect(); document.removeEventListener('click', pick); document.removeEventListener('pointermove', lean); window.removeEventListener('pageshow', back); };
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
        <a href="/" className="logo"><i>F</i><span>FreeNation<em> Softwares</em></span></a>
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
        <div className="cta rv">
          <div className="cta-t">
          <h2 className="h2">Tell me what you want to build.</h2>
          <p className="lead">You get a clear plan and a fixed quote within 24 hours.</p>
          <div className="cta-b">
            <a className="btn btn-p" href={`mailto:${EMAIL}?subject=New%20project%20inquiry`}>Email me</a>
            {/* TODO: Telegram / Fiverr / Upwork links */}
            <a className="btn btn-g" href="/#quote">Price it first</a>
          </div>
          <button className="copy" onClick={copy}>{copied ? '✓ copied' : `${EMAIL} · click to copy`}</button>
          </div>
          <div className="cta-v" aria-hidden="true">{['laserblitz-1', 'sillage-1'].map((s) => <Phone key={s} shot={s} w={200} />)}</div>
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
