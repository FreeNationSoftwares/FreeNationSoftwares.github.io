/* the picture a player can share after the drone attack */
const load = (src: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

export const SITE = 'https://freenationsoftwares.github.io';
export const challenge = (score: number) => `${SITE}/?beat=${score}#laserblitz`;

export async function scoreCard(r: { won: boolean; score: number; downed: number; page: number }): Promise<File> {
  const [ship, drone, gun, blast] = await Promise.all(['lb_ship', 'lb_drone', 'lb_gun', 'lb_blast'].map((n) => load(`/play/${n}.webp`)));
  await document.fonts?.load('600 80px "Geist Variable"').catch(() => {});
  const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d')!, F = '"Geist Variable", system-ui, sans-serif';
  g.fillStyle = '#1b0838'; g.fillRect(0, 0, W, H);
  const glow = (x: number, y: number, s: number, col: string) => { const q = g.createRadialGradient(x, y, 0, x, y, s); q.addColorStop(0, col); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, W, H); };
  glow(540, 330, 720, 'rgba(255,60,220,.42)'); glow(900, 1300, 620, 'rgba(101,83,239,.55)');
  const put = (i: HTMLImageElement, sx: number, sw: number, sh: number, x: number, y: number, w: number, a = 0) => { g.save(); g.translate(x, y); g.rotate(a); g.drawImage(i, sx, 0, sw, sh, -w / 2, (-w * sh) / sw / 2, w, (w * sh) / sw); g.restore(); };
  put(ship, 0, 640, 420, 560, 285, 760, -0.06);
  if (r.won) g.drawImage(blast, 192, 192, 192, 192, 610, 210, 420, 420);
  put(drone, 0, 320, 170, 170, 470, 260, 0.12); put(drone, 960, 320, 170, 930, 560, 230, -0.14);
  g.fillStyle = '#fff'; g.textBaseline = 'alphabetic';
  g.font = `600 64px ${F}`; g.letterSpacing = '-2px'; g.fillText(r.won ? 'I saved the page.' : 'The drones got me.', 72, 742);
  let s = 300; const txt = r.score.toLocaleString('en-US'); g.letterSpacing = '-14px'; do { g.font = `600 ${s}px ${F}`; s -= 10; } while (g.measureText(txt).width > 930); g.fillText(txt, 60, 992);
  g.letterSpacing = '0px'; g.font = `500 40px ${F}`; g.fillStyle = '#eadcff'; g.fillText(`${r.downed} drones down, ${r.page}% of the page left`, 72, 1104);
  g.globalAlpha = 0.95; g.drawImage(gun, 640, 1090, 470, (470 * 526) / 860); g.globalAlpha = 1;
  g.fillStyle = '#fff'; g.font = `600 46px ${F}`; g.fillText('Can you beat it?', 72, 1212); g.font = `500 34px ${F}`; g.fillStyle = '#eadcff'; g.fillText('freenationsoftwares.github.io', 72, 1268);
  const b = await new Promise<Blob | null>((ok) => c.toBlob(ok, 'image/png'));
  if (!b) throw new Error('no image');
  return new File([b], `laserblitz-score-${r.score}.png`, { type: 'image/png' });
}
