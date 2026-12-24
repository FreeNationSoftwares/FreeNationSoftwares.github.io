/* Client pages without a server. Each update is one encrypted file, public/c/<id>-<n>.json.
   The key lives only in the link, after the #, which browsers never send to a server. */
export type Portal = { name: string; client: string; note: string; due: string; steps: { t: string; s: 0 | 1 | 2 }[]; need: string[]; news: { d: string; t: string }[]; files: { t: string; u: string }[]; pays: { t: string; a: number; ok: boolean; u: string }[] };
export type Link = { id: string; key: string };
export const SITE = 'https://freenationsoftwares.github.io', REPO = 'https://github.com/FreeNationSoftwares/freenationsoftwares.github.io';

const enc = new TextEncoder(), dec = new TextDecoder();
const b64 = (b: Uint8Array) => { let s = ''; b.forEach((x) => { s += String.fromCharCode(x); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const un64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const key = (k: string) => crypto.subtle.importKey('raw', un64(k), 'AES-GCM', false, ['encrypt', 'decrypt']);

export function newLink(): Link { const a = 'abcdefghjkmnpqrstuvwxyz23456789', r = crypto.getRandomValues(new Uint8Array(12)); return { id: Array.from(r, (x) => a[x % a.length]).join(''), key: b64(crypto.getRandomValues(new Uint8Array(32))) }; }
export function readLink(s: string): Link | null { const m = s.trim().match(/([a-z0-9]{12})\.([A-Za-z0-9_-]{43})$/); return m ? { id: m[1], key: m[2] } : null; }
export const linkUrl = (l: Link) => `${SITE}/client/#${l.id}.${l.key}`;

export async function seal(p: Portal, l: Link) { const iv = crypto.getRandomValues(new Uint8Array(12)), d = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: enc.encode(l.id) }, await key(l.key), enc.encode(JSON.stringify(p)))), a = new Uint8Array(12 + d.length); a.set(iv); a.set(d, 12); return JSON.stringify({ v: 1, d: b64(a) }); }
export async function open(text: string, l: Link): Promise<Portal> { const a = un64(JSON.parse(text).d), d = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: a.slice(0, 12), additionalData: enc.encode(l.id) }, await key(l.key), a.slice(12)); return clean(JSON.parse(dec.decode(d))); }

export const safeUrl = (u: unknown) => { const s = String(u ?? '').trim(); try { return new URL(s).protocol === 'https:' ? s : ''; } catch { return ''; } };
const str = (v: unknown, n = 400) => String(v ?? '').slice(0, n), arr = (v: unknown) => (Array.isArray(v) ? (v as any[]).filter(Boolean).slice(0, 60) : []);
export function clean(p: any): Portal {
  return { name: str(p?.name, 80), client: str(p?.client, 80), note: str(p?.note), due: str(p?.due, 40), steps: arr(p?.steps).map((x) => ({ t: str(x.t, 120), s: x.s === 2 ? 2 : x.s === 1 ? 1 : 0 })), need: arr(p?.need).map((x) => str(x, 200)), news: arr(p?.news).map((x) => ({ d: str(x.d, 20), t: str(x.t) })), files: arr(p?.files).map((x) => ({ t: str(x.t, 120), u: safeUrl(x.u) })), pays: arr(p?.pays).map((x) => ({ t: str(x.t, 120), a: Math.max(0, Number(x.a) || 0), ok: !!x.ok, u: safeUrl(x.u) })) };
}

export class Offline extends Error {}
/* updates are numbered, so the newest one is the last that exists. A skipped number is fine */
export async function latest(id: string): Promise<{ n: number; text: string } | null> {
  const at = async (n: number) => { let r: Response; try { r = await fetch(`/c/${id}-${n}.json?t=${Date.now()}`, { cache: 'no-store' }); } catch { throw new Offline(); } if (r.status === 404) return null; if (!r.ok) throw new Offline(); const t = await r.text(); return t.startsWith('{') ? t : null; };
  let best: { n: number; text: string } | null = null;
  for (let from = 1; from < 400; from += 5) { const r = await Promise.all([0, 1, 2, 3, 4].map((k) => at(from + k))); r.forEach((t, k) => { if (t) best = { n: from + k, text: t }; }); if (r.every((x) => !x)) break; }
  return best;
}

export const SAMPLE: Portal = {
  name: 'Coffee shop bot', client: 'Sample client', note: 'Ordering works from start to end. Payments are next.', due: '14 January',
  steps: [{ t: 'Plan and screens', s: 2 }, { t: 'Menu and basket', s: 2 }, { t: 'Orders to the kitchen', s: 2 }, { t: 'Payments', s: 1 }, { t: 'Admin panel', s: 0 }, { t: 'Testing with staff', s: 0 }, { t: 'Launch', s: 0 }],
  need: ['Photos of the six cakes', 'Opening hours for public holidays'],
  news: [{ d: '22 Dec', t: 'Kitchen messages arrive in under a second. Try ordering in the test bot.' }, { d: '18 Dec', t: 'The basket remembers the last order, so regulars can repeat it with one tap.' }, { d: '12 Dec', t: 'Screens approved. Work on the menu has started.' }],
  files: [{ t: 'Approved screens', u: SITE }, { t: 'Test bot', u: SITE }],
  pays: [{ t: 'First half', a: 105, ok: true, u: '' }, { t: 'Second half, on delivery', a: 105, ok: false, u: '' }],
};
