'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { tools } from '@/lib/tools';
import { worldOf } from '@/lib/worlds';
import Safe from '../Safe';
import { Nav } from '../Home';

const Invasion = dynamic(() => import('../Invasion'), { ssr: false });
export default function Tools() {
  const [war, setWar] = useState(false), g = worldOf('laserblitz');
  return (
    <div className="case tool" style={{ ['--bg' as any]: '#5b41f5', ['--ink' as any]: '#fff' }}>
      <Nav bar="#5b41f5" />
      <main className="wrap">
        <header className="tool-h"><div><h1>Free tools. Use them today.</h1><p>No sign-up and nothing to install.</p></div></header>
        <div className="prf prf-t">
          {tools.map((t) => { const w = worldOf(t.world); return <a key={t.slug} href={`/tools/${t.slug}/`} style={{ ['--bg' as any]: w.bg, ['--ink' as any]: w.ink }}><img src={`/toys/${t.world}.webp`} width={900} height={760} alt="" /><div><h2>{t.name}</h2><p>{t.line}</p></div></a>; })}
          <button onClick={() => setWar(true)} style={{ ['--bg' as any]: g.bg, ['--ink' as any]: g.ink }}><img src="/toys/laserblitz.webp" width={900} height={760} alt="" /><div><h2>Drone attack</h2><p>Not useful at all. Shoot the drones off this page before they eat it.</p></div></button>
        </div>
      </main>
      {war && <Safe onFail={() => setWar(false)}><Invasion onClose={() => setWar(false)} /></Safe>}
    </div>
  );
}
