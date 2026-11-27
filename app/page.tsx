'use client';

import dynamic from 'next/dynamic';
import { Boot, MenuBar, Cursor, Motion } from '@/components/Chrome';
import Desktop from '@/components/Desktop';
import { WorkIndex, Services, Quote, Contact } from '@/components/Sections';

const Scene = dynamic(() => import('@/components/Scene'), { ssr: false, loading: () => <div className="scene-load" /> });

const ticker = ['Android Apps', 'Telegram Bots', 'Mini Apps', 'Websites', 'AI Automation', 'E-commerce', 'Play Store Launch', 'Monetization'];

export default function Home() {
  return (
    <>
      <Boot />
      <Cursor />
      <MenuBar />
      <main id="top">
        <section className="hero">
          <div className="wrap hero-grid">
            <div className="hero-txt">
              <p className="eyebrow hero-fade">(Indie product studio — est. 2026)</p>
              <h1 className="display h1">
                <span className="h-line"><span>We build</span></span>
                <span className="h-line"><span><em>apps,</em> bots</span></span>
                <span className="h-line"><span>&amp; web that</span></span>
                <span className="h-line"><span><em className="o">ship.</em></span></span>
              </h1>
              <p className="lead hero-fade">FreeNation Softwares designs, builds and launches digital products, from Android apps to Telegram bots. Real users, real revenue, real code.</p>
              <div className="hero-cta hero-fade">
                <a href="#quote" className="btn btn-o">Get an instant estimate</a>
                <a href="#work" className="btn btn-g">See the work ↓</a>
              </div>
            </div>
            <div className="hero-3d">
              <Scene />
              <div className="chip chip-a hero-fade">● LIVE in 178 countries</div>
              <div className="chip chip-b hero-fade">✦ AI-powered</div>
              <div className="chip chip-c hero-fade">⚡ Paid users on Telegram</div>
            </div>
          </div>
          <div className="scroll-hint mono hero-fade">scroll ↓</div>
        </section>

        <div className="ticker">
          <div className="ticker-in">
            {[...ticker, ...ticker, ...ticker].map((t, i) => (<span key={i}>{t}<i>✺</i></span>))}
          </div>
        </div>

        <WorkIndex />
        <Desktop />
        <Services />
        <Quote />
        <Contact />
      </main>
      <Motion />
    </>
  );
}
