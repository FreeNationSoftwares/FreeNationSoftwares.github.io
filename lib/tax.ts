/* India, tax year 2026-27: 30% on every profitable sale, 4% cess on that tax, losses do not count, 1% TDS on the sale value */
export type Sale = { coin: string; buy: number; sell: number };
export function tax(sales: Sale[], tds: boolean) {
  const gain = sales.reduce((s, x) => s + Math.max(0, x.sell - x.buy), 0), loss = sales.reduce((s, x) => s + Math.max(0, x.buy - x.sell), 0);
  const base = gain * 0.3, cess = base * 0.04, cut = tds ? sales.reduce((s, x) => s + x.sell, 0) * 0.01 : 0;
  return { gain, loss, net: gain - loss, base, cess, total: base + cess, cut, left: base + cess - cut };
}
