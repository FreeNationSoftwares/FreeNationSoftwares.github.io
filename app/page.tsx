'use client';

import { Suspense, useCallback, useState } from 'react';
import dynamic from 'next/dynamic';
import { Nav, CTA, Effects } from '@/components/UI';
import { Play, Work, Crypto, Services, Process, Quote, FAQ } from '@/components/Home';
import { Phone } from '@/components/Screens';
import { useLowPower } from '@/lib/hooks';

const Scene = dynamic(() => import('@/components/Scene'), { ssr: false });
const SHOTS = ['bouncer-1', 'cryptora-1', 'jyotara-2', 'unpass-1', 'laserblitz-2'];

/* the flat fan is in the HTML from the start; on capable desktops the 3D version fades in over it */
function HeroVisual() {
  const low = useLowPower();
  const [ready, setReady] = useState(false);
  const [slow, setSlow] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  const onSlow = useCallback(() => { setReady(false); setTimeout(() => setSlow(true), 600); }, []);
  return (
    <div className={`stage ${ready ? 'is3d' : ''}`}>
      <div className="fan">{SHOTS.map((s, i) => <div key={s} className={`f f${i}`}><Phone shot={s} w={250} eager /></div>)}</div>
      {low === false && !slow && <Suspense fallback={null}><Scene shots={SHOTS} onReady={onReady} onSlow={onSlow} /></Suspense>}
    </div>
  );
}

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <section className="hero">
          <div className="wrap hero-c">
            <h1 className="h1">Apps, bots and crypto products that ship.</h1>
            <p className="lead">FreeNation Softwares designs, builds and launches Android apps, Telegram bots, crypto payments and websites.</p>
            <div className="hero-cta">
              <a href="#quote" className="btn btn-p">Price your project</a>
              <a href="#play" className="btn btn-g">Try my work</a>
            </div>
          </div>
          <HeroVisual />
        </section>
        <Play />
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
