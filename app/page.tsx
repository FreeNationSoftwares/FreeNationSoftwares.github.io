'use client';

import dynamic from 'next/dynamic';
import { Boot, MenuBar, Cursor, Motion } from '@/components/Chrome';
import Desktop from '@/components/Desktop';
import { WorkIndex, Services, Quote, Contact } from '@/components/Sections';
import { CryptoSection, StoreShowcase } from '@/components/Features';
import { Phone } from '@/components/Screens';
import { useLowPower } from '@/lib/hooks';

const Scene = dynamic(() => import('@/components/Scene'), { ssr: false, loading: () => <div className="scene-load" /> });

const ticker = ['Android Apps', 'Telegram Bots', 'Mini Apps', 'Crypto Payments', 'Web3', 'AR Games', 'Websites', 'AI Automation', 'E-commerce'];

function HeroVisual() {
  const low = useLowPower();
  if (low === null) return <div className="scene-load" />;
  if (low)
    return (
      <div className="hero-stack">
        <div className="hs hs-l"><Phone id="unpass" scale={0.5} /></div>
        <div className="hs hs-c"><Phone id="jyotara" scale={0.58} /></div>
        <div className="hs hs-r"><Phone id="rugguard" scale={0.5} /></div>
      </div>
    );
  return <Scene />;
}

export default function Home() {
  return (
    <>
      <Boot />
      <Cursor />
      <MenuBar />
      <main id="top">
        <section className="hero">
          <div className="blob" aria-hidden="true" />
          <div className="wrap hero-grid">
            <div className="hero-txt">
              <p className="eyebrow hero-fade">(Indie product studio — est. 2026)</p>
              <h1 className="display h1">
                <span className="h-line"><span>We build</span></span>
                <span className="h-line"><span><em>apps,</em> bots</span></span>
                <span className="h-line"><span>&amp; web that</span></span>
                <span className="h-line"><span><em className="o">ship.</em></span></span>
              </h1>
              <p className="lead hero-fade">FreeNation Softwares designs, builds and launches digital products, from Android apps and AR games to Telegram bots and crypto payment gateways. Real users, real revenue, real code.</p>
              <div className="hero-cta hero-fade">
                <a href="#quote" className="btn btn-o">Get an instant estimate</a>
                <a href="#work" className="btn btn-g">See the work ↓</a>
              </div>
            </div>
            <div className="hero-3d">
              <HeroVisual />
              <div className="chip chip-a hero-fade">● LIVE in 178 countries</div>
              <div className="chip chip-b hero-fade">✦ AI-powered</div>
              <div className="chip chip-c hero-fade">⚡ Crypto & Web3</div>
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
        <CryptoSection />
        <StoreShowcase />
        <Services />
        <Quote />
        <Contact />
      </main>
      <Motion />
    </>
  );
}
