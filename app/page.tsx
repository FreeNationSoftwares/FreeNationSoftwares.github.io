'use client';

import dynamic from 'next/dynamic';
import { Nav, CTA, Effects } from '@/components/UI';
import { Stats, Work, Crypto, Services, Process, Quote, FAQ } from '@/components/Home';
import { Phone } from '@/components/Screens';
import { useLowPower } from '@/lib/hooks';

const Scene = dynamic(() => import('@/components/Scene'), { ssr: false, loading: () => <div className="scene-load" /> });

const stack = ['Flutter', 'Next.js', 'Node.js', 'TypeScript', 'Three.js', 'Telegram Mini Apps', 'TON', 'BEP20', 'TRON', 'WalletConnect', 'Cloudflare Workers', 'Vercel', 'PostgreSQL', 'AdMob', 'Play Billing', 'LLM APIs'];

function HeroVisual() {
  const low = useLowPower();
  if (low === null) return <div className="scene-load" />;
  if (low)
    return (
      <div className="hero-stack">
        <div className="hs hs-l"><Phone id="unpass" scale={0.5} /></div>
        <div className="hs hs-c"><Phone id="cryptora" scale={0.58} /></div>
        <div className="hs hs-r"><Phone id="jyotara" scale={0.5} /></div>
      </div>
    );
  return <Scene />;
}

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <section className="hero">
          <div className="hero-grid-bg" />
          <div className="wrap hero-c">
            <span className="pill-av fade-in"><b>Available</b> for new projects · replies in 24h</span>
            <h1 className="h1">
              <span className="ln grad">Apps, bots and crypto products</span>
              <span className="ln">that <span className="acc">actually ship.</span></span>
            </h1>
            <p className="lead fade-in" style={{ animationDelay: '.3s' }}>FreeNation Softwares designs, builds and launches Android apps, Telegram bots and Mini Apps, crypto payment gateways and websites, with real users and real revenue.</p>
            <div className="hero-cta fade-in" style={{ animationDelay: '.45s' }}>
              <a href="#work" className="btn btn-p">See the work</a>
              <a href="#quote" className="btn btn-g">Get an instant estimate →</a>
            </div>
          </div>
          <div className="hero-3d fade-in" style={{ animationDelay: '.2s' }}><HeroVisual /></div>
        </section>

        <div className="strip"><div className="strip-in">{[...stack, ...stack].map((t, i) => <span key={i}>{t}</span>)}</div></div>

        <Stats />
        <Work />
        <Crypto />
        <Services />
        <Process />
        <Quote />
        <FAQ />
        <CTA />
      </main>
      <Effects />
    </>
  );
}
