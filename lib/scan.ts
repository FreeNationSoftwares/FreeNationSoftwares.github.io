/* RugGuard's own scanner, ported to the browser. Penalties: low 5, medium 12, high 25, critical 60. */
export const PTS = { ok: 0, low: 5, medium: 12, high: 25, critical: 60 } as const;
export type Sev = keyof typeof PTS;
export type Flag = [Sev, string, string];
export type Report = { address: string; chain: string; name: string; symbol: string; score: number | null; flags: Flag[]; price?: number; liq?: number; url?: string; sources: string[] };
export class ScanError extends Error {}

export const CHAINS: Record<string, string> = { solana: 'Solana', ethereum: 'Ethereum', bsc: 'BNB Chain', base: 'Base', arbitrum: 'Arbitrum', polygon: 'Polygon' };
const GO: Record<string, string> = { ethereum: '1', bsc: '56', base: '8453', arbitrum: '42161', polygon: '137' }, HP: Record<string, number> = { ethereum: 1, bsc: 56, base: 8453 };
const HINTS: [string, RegExp][] = [['solana', /pump\.fun|solscan\.io|birdeye\.so(?!.*chain=)|raydium\.io|jup\.ag/], ['bsc', /bscscan\.com|chain=bsc/], ['base', /basescan\.org|chain=base/], ['arbitrum', /arbiscan\.io/], ['polygon', /polygonscan\.com/], ['ethereum', /etherscan\.io|chain=ethereum/]];
const num = (v: unknown) => { if (v == null || v === '') return null; const n = Number(v); return Number.isFinite(n) ? n : null; };
const one = (v: unknown) => v != null && String(v) === '1';
export const short = (v: number) => (v >= 1e9 ? `${(v / 1e9).toFixed(2)}B` : v >= 1e6 ? `${(v / 1e6).toFixed(2)}M` : v >= 1e3 ? `${(v / 1e3).toFixed(1)}K` : v.toFixed(0));

export function parse(raw: string) {
  const t = raw.trim(), dex = t.match(/dexscreener\.com\/([a-z]+)\/([A-Za-z0-9]+)/);
  const hint = (dex && CHAINS[dex[1]] ? dex[1] : HINTS.find(([, r]) => r.test(t.toLowerCase()))?.[0]) ?? null;
  const evm = t.match(/0x[a-fA-F0-9]{40}(?![a-fA-F0-9])/);
  if (evm) return { address: evm[0], evm: true, hint: hint === 'solana' ? null : hint, pair: !!dex };
  const sol = t.match(/[1-9A-HJ-NP-Za-km-z]{32,44}/g);
  return sol ? { address: sol[sol.length - 1], evm: false, hint: 'solana', pair: !!dex } : null;
}

let answered = 0;
async function get(url: string): Promise<any> {
  const c = new AbortController(), h = setTimeout(() => c.abort(), 12000);
  try { const r = await fetch(url, { signal: c.signal, headers: { Accept: 'application/json' } }); answered++; return r.ok ? await r.json() : null; } catch { return null; } finally { clearTimeout(h); }
}

function market(m: any): Flag[] {
  if (!m) return [['high', 'No active trading pair', 'No market found. The token may be dead or not launched yet.']];
  const f: Flag[] = [], liq = num(m.liquidity?.usd), fdv = num(m.fdv), born = num(m.pairCreatedAt);
  if (liq != null) f.push(liq < 1000 ? ['high', 'Almost no liquidity', `Only $${liq.toFixed(0)} in the pool. You may not be able to sell.`] : liq < 10000 ? ['medium', 'Low liquidity', `$${liq.toFixed(0)} in the pool. Big sells will crash the price.`] : ['ok', 'Healthy liquidity', `$${short(liq)} in the main pool.`]);
  if (born) { const h = (Date.now() - born) / 36e5; if (h < 24) f.push(['low', 'Brand new token', `Trading started ${h < 1 ? `${Math.max(1, Math.round(h * 60))} min` : `${Math.floor(h)} h`} ago. Most rugs happen on the first day.`]); }
  if (fdv != null && liq && fdv / liq > 100) f.push(['low', 'Market cap far above liquidity', 'The valuation is over 100 times the pool, so the price is easy to dump.']);
  return f;
}

function goplus(d: any): Flag[] {
  const f: Flag[] = [], add = (k: string, s: Sev, a: string, b: string) => { if (one(d[k])) f.push([s, a, b]); };
  if (one(d.is_honeypot)) f.push(['critical', 'Honeypot', 'You can buy this token, but you cannot sell it.']); else if (d.is_honeypot != null) f.push(['ok', 'Not a honeypot', 'Selling looks possible.']);
  add('cannot_sell_all', 'high', 'Cannot sell everything', 'The contract blocks selling your full balance.');
  for (const side of ['buy', 'sell']) { const t = num(d[`${side}_tax`]); if (t == null) continue; const p = t * 100; if (p > 50) f.push(['critical', `Extreme ${side} tax`, `${p.toFixed(0)}% of every ${side} is taken.`]); else if (p > 10) f.push(['high', `High ${side} tax`, `${p.toFixed(1)}% ${side} tax.`]); else if (p > 5) f.push(['medium', `Noticeable ${side} tax`, `${p.toFixed(1)}% ${side} tax.`]); }
  if (one(d.is_open_source)) f.push(['ok', 'Contract verified', 'The source code is public.']); else if (d.is_open_source != null) f.push(['high', 'Contract not verified', 'The source code is hidden, so nobody can check what it does.']);
  add('owner_change_balance', 'critical', 'Owner can change balances', 'The owner can edit wallet balances, including yours.');
  add('hidden_owner', 'high', 'Hidden owner', 'Someone keeps secret control of the contract.');
  add('can_take_back_ownership', 'high', 'Ownership can be reclaimed', 'Ownership that was given up can be taken back.');
  add('slippage_modifiable', 'high', 'Tax can be changed', 'The owner can raise the tax at any time.');
  add('selfdestruct', 'high', 'Self-destruct function', 'The contract can be destroyed.');
  add('is_mintable', 'medium', 'Mintable', 'New tokens can be created at any time.');
  add('is_blacklisted', 'medium', 'Blacklist function', 'Wallets can be blocked from trading.');
  add('transfer_pausable', 'medium', 'Trading can be paused', 'The owner can stop all transfers.');
  add('is_proxy', 'medium', 'Upgradeable contract', 'The code can be swapped for new code later.');
  add('trading_cooldown', 'low', 'Trading cooldown', 'Limits how often you can trade.');
  add('external_call', 'low', 'External calls', 'It calls other contracts, so its behaviour can change.');
  const own = String(d.owner_address ?? '').toLowerCase(); if (d.owner_address != null && (!own || /^0x0{40}$/.test(own) || own.endsWith('dead'))) f.push(['ok', 'Ownership renounced', 'No owner can change the contract.']);
  const lp: any[] = d.lp_holders ?? []; if (lp.length) { const l = lp.reduce((s, h) => s + (one(h.is_locked) || /^0x0{40}$|^0x0+dead$/i.test(String(h.address ?? '')) ? num(h.percent) ?? 0 : 0), 0) * 100; f.push(l < 50 ? ['high', 'Liquidity not locked', `Only ${l.toFixed(0)}% of the pool is locked or burned. The developer can pull it.`] : ['ok', 'Liquidity locked', `${l.toFixed(0)}% of the pool is locked or burned.`]); }
  const top = ((d.holders ?? []) as any[]).slice(0, 10).reduce((s, h) => s + (one(h.is_contract) || one(h.is_locked) ? 0 : num(h.percent) ?? 0), 0) * 100;
  if (top > 50) f.push(['high', 'A few wallets hold most of it', `Top wallets own ${top.toFixed(0)}% of the tokens. One sale can crash it.`]); else if (top > 30) f.push(['medium', 'Concentrated holders', `Top wallets own ${top.toFixed(0)}% of the tokens.`]);
  const cr = (num(d.creator_percent) ?? 0) * 100; if (cr > 10) f.push(['medium', 'Creator holds a lot', `The creator still holds ${cr.toFixed(0)}%.`]);
  return f;
}

function rugcheck(r: any): Flag[] {
  const risks: any[] = r.risks ?? [], names = risks.map((x) => String(x?.name ?? '').toLowerCase());
  const f: Flag[] = risks.filter(Boolean).map((x) => { const n = String(x.name ?? 'Risk').toLowerCase(); return [n.includes('freeze authority') ? 'critical' : n.includes('mint authority') || x.level === 'danger' ? 'high' : x.level === 'warn' ? 'medium' : 'low', String(x.name ?? 'Risk'), String(x.description || 'Reported by RugCheck.')] as Flag; });
  if (!names.some((n) => n.includes('freeze authority'))) f.push(['ok', 'Cannot freeze your tokens', 'The freeze authority is switched off.']);
  if (!names.some((n) => n.includes('mint authority'))) f.push(['ok', 'No new tokens', 'The mint authority is switched off.']);
  const l = num(r.lpLockedPct); if (l != null && l >= 90) f.push(['ok', 'Liquidity locked', `${l.toFixed(0)}% of the pool is locked.`]);
  return f;
}
function goplusSol(d: any): Flag[] {
  const on = (k: string) => one(d[k]?.status ?? d[k]), f: Flag[] = [];
  f.push(on('freezable') ? ['critical', 'Can freeze your tokens', 'The developer can freeze your wallet so you cannot sell.'] : ['ok', 'Cannot freeze your tokens', 'The freeze authority is switched off.']);
  f.push(on('mintable') ? ['high', 'New tokens can be printed', 'The developer can mint more and dump them.'] : ['ok', 'No new tokens', 'The mint authority is switched off.']);
  if (on('closable')) f.push(['high', 'Accounts can be closed', 'The authority can close token accounts.']);
  if (on('metadata_mutable')) f.push(['low', 'Name can change', 'The name, logo or links can be changed later.']);
  const t = ((d.holders ?? []) as any[]).slice(0, 10).reduce((s, h) => s + (num(h?.percent) ?? 0), 0), p = t <= 1 ? t * 100 : t; if (p > 50) f.push(['high', 'A few wallets hold most of it', `Top wallets own ${p.toFixed(0)}% of the tokens.`]);
  return f;
}

export async function scan(raw: string): Promise<Report> {
  answered = 0;
  const q = parse(raw); if (!q) throw new ScanError('That does not look like a token address. Paste the contract address, or a DexScreener or pump.fun link.');
  let { address } = q, chain: string | null = q.hint;
  if (q.pair && chain) { const r = await get(`https://api.dexscreener.com/latest/dex/pairs/${chain}/${address}`), b = r?.pairs?.[0]?.baseToken?.address; if (b) address = b; }
  const dx = await get(`https://api.dexscreener.com/latest/dex/tokens/${address}`);
  const m = ((dx?.pairs ?? []) as any[]).filter((p) => String(p?.baseToken?.address).toLowerCase() === address.toLowerCase() && (!chain || p.chainId === chain)).sort((a, b) => (num(b.liquidity?.usd) ?? 0) - (num(a.liquidity?.usd) ?? 0))[0] ?? null;
  chain ??= m?.chainId ?? null;
  const gp = async (c: string) => { const r = (await get(`https://api.gopluslabs.io/api/v1/token_security/${GO[c]}?contract_addresses=${address}`))?.result; const d: any = r && Object.keys(r).length ? r[address.toLowerCase()] ?? Object.values(r)[0] : null; return d && (d.is_honeypot != null || d.is_open_source != null) ? d : null; };
  let g: any = null;
  if (!chain) for (const c of Object.keys(GO)) { g = await gp(c); if (g) { chain = c; break; } }
  if (chain && !CHAINS[chain]) throw new ScanError('This token is on a network the checker does not support yet.');
  const flags: Flag[] = [], sources: string[] = m ? ['DexScreener'] : []; let trap = false, deep = false, name = m?.baseToken?.name ?? '', symbol = m?.baseToken?.symbol ?? '';
  if (chain === 'solana') {
    const r = await get(`https://api.rugcheck.xyz/v1/tokens/${address}/report/summary`);
    if (r && Array.isArray(r.risks ?? [])  && (r.risks || r.score != null)) { flags.push(...rugcheck(r)); sources.push('RugCheck'); deep = true; }
    else { const s = (await get(`https://api.gopluslabs.io/api/v1/solana/token_security?contract_addresses=${address}`))?.result, d: any = s && (s[address] ?? Object.values(s)[0]); if (d && (d.freezable != null || d.mintable != null)) { flags.push(...goplusSol(d)); sources.push('GoPlus'); deep = true; name ||= d.metadata?.name ?? ''; symbol ||= d.metadata?.symbol ?? ''; } }
  } else if (chain) {
    const [a, h] = await Promise.all([g ?? gp(chain), HP[chain] ? get(`https://api.honeypot.is/v2/IsHoneypot?address=${address}&chainID=${HP[chain]}`) : null]);
    if (a) { flags.push(...goplus(a)); sources.push('GoPlus'); deep = true; trap ||= one(a.is_honeypot); name ||= a.token_name ?? ''; symbol ||= a.token_symbol ?? ''; }
    if (h) { const bad = h.honeypotResult?.isHoneypot === true; sources.push('Honeypot.is'); /* one test trade is not a contract check */ deep ||= bad; trap ||= bad; flags.push(bad ? ['critical', 'Honeypot', 'A test sale failed. Buyers cannot sell.'] : h.simulationSuccess ? ['ok', 'Test sale went through', 'A simulated buy and sell both worked.'] : ['medium', 'Test sale failed', 'A trade could not be simulated. Be careful.']); }
  }
  if (!m && !sources.length) throw new ScanError(answered ? 'Token not found on Solana, Ethereum, BNB Chain, Base, Arbitrum or Polygon. It may be a wallet address.' : 'The public scanners could not be reached. Check your internet, or switch off your ad blocker for this page, and try again.');
  flags.push(...market(m));
  const seen = new Set<string>(), uniq = flags.filter(([, t]) => { const k = t.toLowerCase(); return !seen.has(k) && !!seen.add(k); }).sort((a, b) => PTS[b[0]] - PTS[a[0]]);
  let score = Math.max(0, 100 - uniq.reduce((s, x) => s + PTS[x[0]], 0)); if (trap) score = Math.min(5, score);
  // market data alone says nothing about the contract, so there is no score without a security source
  return { address, chain: chain ?? '', name: name || 'Unknown token', symbol, score: deep ? score : null, flags: uniq, price: num(m?.priceUsd) ?? undefined, liq: num(m?.liquidity?.usd) ?? undefined, url: typeof m?.url === 'string' && m.url.startsWith('https://dexscreener.com/') ? m.url : undefined, sources };
}
export const level = (v: number) => (v < 45 ? 'bad' : v < 75 ? 'mid' : 'good');
