/* one price list for the quote form, the service pages and the bot calculator */
export const TYPES = [['Android app', 350], ['Telegram bot', 120], ['Mini App', 300], ['Crypto / Web3', 400], ['Website', 150], ['E-commerce', 250], ['Game', 450], ['AI automation', 100]] as const;
export const FEATS = [['User accounts', 60], ['Payments', 90], ['Admin panel', 110], ['AI features', 90], ['Ads (AdMob)', 40], ['Multi-language', 50], ['Custom animations', 70], ['Store publishing', 50]] as const;
export function estimate(type: number, feats: string[], fast = false) {
  const b = (TYPES[type][1] + FEATS.filter((f) => feats.includes(f[0])).reduce((s, f) => s + f[1], 0)) * (fast ? 1.35 : 1);
  return { lo: Math.round(b / 10) * 10, hi: Math.round((b * 1.5) / 10) * 10, wk: Math.max(1, Math.round(b / 220 / (fast ? 1.6 : 1))) };
}
