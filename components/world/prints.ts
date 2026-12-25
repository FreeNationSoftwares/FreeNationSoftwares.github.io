import * as THREE from 'three';
import { mat, paint } from './kit';

/* everything that is printed on paper, cards and dials inside the 3D worlds */
type C = CanvasRenderingContext2D;
const F = '"Gabarito Variable", system-ui, sans-serif';
const once = new Map<string, THREE.Texture>();
const tex = (k: string, w: number, h: number, f: (g: C) => void) => { let t = once.get(k); if (!t) { t = paint(w, h, f); once.set(k, t); } return t; };
const box = (g: C, c: string, x: number, y: number, w: number, h: number, r = 0) => { g.fillStyle = c; g.beginPath(); if (r) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); g.fill(); };
const dot = (g: C, c: string, x: number, y: number, r: number) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const word = (g: C, s: string, x: number, y: number, size: number, c: string, a: CanvasTextAlign = 'left') => { g.fillStyle = c; g.font = `800 ${size}px ${F}`; g.textAlign = a; g.fillText(s, x, y); };
const line = (g: C, d: string, c: string, w: number) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(new Path2D(d)); };
const rows = (g: C, y: number, n: number, c = '#c4caea') => { for (let i = 0; i < n; i++) box(g, c, 24, y + i * 20, 192 - (i % 4) * 30, 8, 4); };
const view = (g: C, x: number, y: number, w: number, h: number) => { g.save(); g.beginPath(); g.roundRect(x, y, w, h, 12); g.clip(); box(g, '#8ed2ff', x, y, w, h); dot(g, '#ffd23f', x + w * 0.74, y + h * 0.28, h * 0.13); g.fillStyle = '#2fae6a'; g.fill(new Path2D(`M${x} ${y + h} L${x + w * 0.36} ${y + h * 0.4} L${x + w * 0.66} ${y + h} Z`)); g.fillStyle = '#1f8f55'; g.fill(new Path2D(`M${x + w * 0.4} ${y + h} L${x + w * 0.72} ${y + h * 0.55} L${x + w * 1.05} ${y + h} Z`)); g.restore(); };

/* what PDF Kitchen cooks: one sheet for each kind of job it does */
const SHEETS: [string, (g: C) => void][] = [
  ['pdf', (g) => { box(g, '#ff4d5e', 24, 24, 84, 40, 8); word(g, 'PDF', 34, 55, 32, '#fff'); rows(g, 92, 10); }],
  ['photo', (g) => { view(g, 16, 16, 208, 220); word(g, 'JPG', 120, 290, 44, '#2f7bff', 'center'); }],
  ['sign', (g) => { rows(g, 34, 6); line(g, 'M30 238 C52 150 70 172 60 220 C54 250 84 214 98 200 C96 238 116 226 126 206 C128 232 148 224 160 208 S196 214 212 196', '#312e81', 8); box(g, '#c4caea', 24, 262, 192, 5); word(g, 'Signed', 120, 300, 30, '#16a34a', 'center'); }],
  ['scan', (g) => { box(g, '#eef0ff', 0, 0, 240, 320); box(g, '#fff', 52, 56, 136, 190, 6); for (let i = 0; i < 7; i++) box(g, '#c4caea', 68, 80 + i * 20, 104 - (i % 3) * 24, 8, 4); line(g, 'M30 74 V34 H70 M170 34 H210 V74 M210 228 V268 H170 M70 268 H30 V228', '#4f46e5', 11); box(g, '#22c55e', 36, 146, 168, 7); word(g, 'Scan', 120, 306, 28, '#4f46e5', 'center'); }],
  ['open', (g) => { rows(g, 34, 3); line(g, 'M88 150 V116 a32 32 0 0 1 62 -12', '#16a34a', 15); box(g, '#16a34a', 66, 148, 108, 86, 18); dot(g, '#fff', 120, 184, 12); box(g, '#fff', 115, 186, 10, 26, 5); word(g, 'Unlocked', 120, 286, 36, '#16a34a', 'center'); }],
  ['small', (g) => { line(g, 'M120 30 V92 M94 68 L120 94 L146 68 M120 226 V164 M94 188 L120 162 L146 188', '#f59e0b', 14); box(g, '#c4caea', 40, 122, 160, 12, 6); word(g, '5 MB', 120, 262, 28, '#9aa3c8', 'center'); word(g, '200 KB', 120, 302, 42, '#d97706', 'center'); }],
  ['id', (g) => { box(g, '#cfe6ff', 58, 28, 124, 150, 12); g.save(); g.beginPath(); g.roundRect(58, 28, 124, 150, 12); g.clip(); dot(g, '#4f46e5', 120, 190, 52); dot(g, '#f2b98a', 120, 94, 32); g.restore(); line(g, 'M64 236 C84 196 92 214 88 232 C108 206 118 240 134 214 S170 226 180 212', '#312e81', 7); word(g, 'Photo ID', 120, 296, 32, '#312e81', 'center'); }],
  ['text', (g) => { word(g, 'Aa', 120, 120, 104, '#312e81', 'center'); for (let i = 0; i < 6; i++) box(g, i ? '#c4caea' : '#4f46e5', 24, 156 + i * 20, 192 - (i % 3) * 36, 8, 4); word(g, 'TXT', 120, 304, 34, '#db2777', 'center'); }],
];
export const sheets = () => SHEETS.map(([k, f]) => mat('#ffffff', { r: 0.8, map: tex('sheet' + k, 240, 320, (g) => { box(g, '#fff', 0, 0, 240, 320); f(g); }) }));

/* what AutoPost prints besides the news */
export const chartTex = () => tex('chart', 384, 512, (g) => { box(g, '#fff8ea', 0, 0, 384, 512); word(g, 'BTC today', 28, 74, 56, '#1d1512'); word(g, '+4.2%', 28, 136, 50, '#12a150'); [[60, 330, 60], [110, 300, 80], [160, 320, 50], [210, 262, 86], [260, 236, 70], [310, 196, 84]].forEach(([x, y, h], i) => { const c = i === 2 ? '#e5484d' : '#12a150'; box(g, c, x + 13, y - 22, 5, h + 44); box(g, c, x, y, 31, h, 5); }); box(g, '#d8cdbb', 28, 420, 328, 5); word(g, 'Daily chart', 28, 470, 34, '#8d8073'); });
export const statsTex = () => tex('stats', 384, 512, (g) => { box(g, '#1d1512', 0, 0, 384, 512); word(g, 'Market mood', 192, 80, 50, '#fff8ea', 'center'); g.lineCap = 'butt'; g.lineWidth = 44; ['#e5484d', '#ff9d3d', '#ffd44d', '#7ccf5a', '#12a150'].forEach((c, i) => { g.strokeStyle = c; g.beginPath(); g.arc(192, 300, 128, Math.PI + i * 0.628 + 0.03, Math.PI + (i + 1) * 0.628 - 0.03); g.stroke(); }); line(g, 'M192 300 L262 222', '#fff8ea', 12); dot(g, '#fff8ea', 192, 300, 18); word(g, '72', 192, 410, 84, '#fff8ea', 'center'); word(g, 'Greed', 192, 462, 40, '#7ccf5a', 'center'); });

/* the twelve signs, drawn as strokes so that no phone swaps them for emoji. Each fits in -1…1 */
const ZODIAC = [
  'M-.9 -.3 C-.9 -1.05 -.1 -1.05 0 0 V1 M0 0 C.1 -1.05 .9 -1.05 .9 -.3',
  'M-.8 -1 C-.6 -.05 .6 -.05 .8 -1 M.55 .4 A.55 .55 0 1 1 -.55 .4 A.55 .55 0 1 1 .55 .4',
  'M-.8 -.95 Q0 -.6 .8 -.95 M-.8 .95 Q0 .6 .8 .95 M-.35 -.78 V.78 M.35 -.78 V.78',
  'M-.2 -.3 A.3 .3 0 1 1 -.8 -.3 A.3 .3 0 1 1 -.2 -.3 M.8 .3 A.3 .3 0 1 1 .2 .3 A.3 .3 0 1 1 .8 .3 M-.78 -.45 C-.4 -1 .5 -.9 .9 -.45 M.78 .45 C.4 1 -.5 .9 -.9 .45',
  'M-.15 .3 A.3 .3 0 1 1 -.75 .3 A.3 .3 0 1 1 -.15 .3 M-.2 .15 C-1 -1.15 .75 -1.25 .42 -.2 C.3 .2 .1 .9 .5 .92 Q.75 .92 .88 .6',
  'M-.95 -.75 Q-.7 -.8 -.65 -.4 V.7 M-.65 -.4 Q-.5 -.95 -.2 -.55 V.7 M-.2 -.4 Q0 -.95 .25 -.55 V.45 Q.3 .9 .75 1 M.25 -.1 C.95 -.7 1.05 .35 .02 .95',
  'M-.95 .85 H.95 M-.95 .4 H-.35 C-.95 -.35 -.45 -.85 0 -.85 C.45 -.85 .95 -.35 .35 .4 H.95',
  'M-.95 -.75 Q-.7 -.8 -.65 -.4 V.7 M-.65 -.4 Q-.5 -.95 -.2 -.55 V.7 M-.2 -.4 Q0 -.95 .25 -.55 V.5 Q.35 .95 .92 .68 M.66 .42 L.94 .67 L.7 .98',
  'M-.85 .85 L.85 -.85 M.1 -.85 H.85 V-.1 M-.55 -.1 L.1 .55',
  'M-.95 -.7 L-.55 .5 L-.25 -.5 Q0 -.95 .15 -.3 V.5 Q.15 .95 -.25 1 M.15 .3 C.25 -.25 .95 -.05 .85 .42 C.75 .8 .3 .72 .15 .35',
  'M-.95 -.15 L-.55 -.55 L-.18 -.15 L.2 -.55 L.57 -.15 L.95 -.55 M-.95 .5 L-.55 .1 L-.18 .5 L.2 .1 L.57 .5 L.95 .1',
  'M-.75 -.95 Q0 0 -.75 .95 M.75 -.95 Q0 0 .75 .95 M-.8 0 H.8',
];
export const zodiac = () => tex('zodiac', 1024, 1024, (g) => {
  box(g, '#2a1a86', 0, 0, 1024, 1024); g.translate(512, 512);
  ZODIAC.forEach((d, i) => { g.save(); g.rotate((i / 12) * 6.283); g.fillStyle = i % 2 ? '#3a26a8' : '#2f1d92'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 505, -1.833, -1.309); g.fill(); g.translate(0, -402); g.scale(56, 56); line(g, d, '#ffe08a', 0.2); g.restore(); });
  g.strokeStyle = '#ffd36b'; g.lineWidth = 10; [500, 300].forEach((R) => { g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke(); });
});
/* a North Indian birth chart, and three Tarot cards */
export const kundli = () => tex('kundli', 320, 320, (g) => { box(g, '#fff4d6', 0, 0, 320, 320); line(g, 'M16 16 H304 V304 H16 Z M16 16 L304 304 M304 16 L16 304 M160 16 L304 160 L160 304 L16 160 Z', '#b3541e', 7); [['Su', 160, 96], ['Mo', 88, 60], ['Ma', 60, 100], ['Me', 160, 250], ['Ju', 232, 60], ['Ve', 88, 170], ['Sa', 262, 232], ['Ra', 232, 170]].forEach(([s, x, y]) => word(g, s as string, x as number, y as number, 28, '#4a1d6b', 'center')); });
const card = (k: string, name: string, bg: string, f: (g: C) => void) => tex('tarot' + k, 200, 320, (g) => { box(g, '#ffd36b', 0, 0, 200, 320); box(g, bg, 10, 10, 180, 300, 8); f(g); word(g, name, 100, 290, 30, '#ffe9b0', 'center'); });
export const tarot = () => [
  card('sun', 'The Sun', '#d9591c', (g) => { for (let i = 0; i < 12; i++) { g.save(); g.translate(100, 134); g.rotate(i * 0.5236); g.fillStyle = '#ffd36b'; g.fill(new Path2D(i % 2 ? 'M-9 -56 L0 -86 L9 -56 Z' : 'M-11 -56 L0 -98 L11 -56 Z')); g.restore(); } dot(g, '#ffe9b0', 100, 134, 48); }),
  card('moon', 'The Moon', '#2b2a86', (g) => { dot(g, '#ffe9b0', 100, 134, 62); dot(g, '#2b2a86', 128, 118, 54); [[44, 54], [160, 60], [158, 214], [48, 222]].forEach(([x, y]) => dot(g, '#ffd36b', x, y, 6)); }),
  card('star', 'The Star', '#8a1c62', (g) => { g.translate(100, 134); g.fillStyle = '#ffe9b0'; g.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? 26 : i % 4 ? 58 : 88, a = (i / 16) * 6.283; g.lineTo(Math.sin(a) * r, -Math.cos(a) * r); } g.fill(); g.setTransform(1, 0, 0, 1, 0, 0); }),
].map((map) => mat('#ffffff', { r: 0.6, map }));

/* the screen of the phone that is the blaster */
export const aim = () => tex('aim', 200, 400, (g) => { box(g, '#12062e', 0, 0, 200, 400); line(g, 'M100 130 V168 M100 232 V270 M30 200 H68 M132 200 H170', '#46f0ff', 9); g.strokeStyle = '#46f0ff'; g.lineWidth = 7; g.beginPath(); g.arc(100, 200, 50, 0, 7); g.stroke(); dot(g, '#ff3355', 100, 200, 9); box(g, '#2fd48a', 24, 30, 110, 14, 7); box(g, 'rgba(255,255,255,.25)', 134, 30, 42, 14, 7); word(g, '12', 100, 362, 54, '#fff', 'center'); });
/* the sign that stands in the garden */
export const priced = () => tex('priced', 300, 200, (g) => { box(g, '#fff', 0, 0, 300, 200); word(g, 'Exact price', 150, 66, 46, '#0f3b66', 'center'); word(g, 'under a minute', 150, 110, 34, '#ff5a8a', 'center'); line(g, 'M122 156 L142 174 L182 134', '#2fae6a', 14); });
/* the tube the tablets come from */
export const tube = () => tex('tube', 768, 384, (g) => { box(g, '#fff', 0, 0, 768, 384); box(g, '#ff8a1f', 0, 262, 768, 122); [0, 384].forEach((x) => { word(g, 'Dewra', x + 192, 150, 96, '#e2487c', 'center'); word(g, 'Glow tablets', x + 192, 210, 40, '#8a4a5e', 'center'); word(g, 'Just add water', x + 192, 338, 40, '#fff', 'center'); }); });
