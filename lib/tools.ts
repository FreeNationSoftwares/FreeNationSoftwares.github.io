export const tools = [
  { slug: 'token-checker', world: 'rugguard', name: 'Token scam checker', h1: 'Is this token a scam?', line: 'Paste a contract address and get a safety score before you buy.', title: 'Free Token Scam Checker: Honeypot and Rug-Pull Test' },
  { slug: 'crypto-tax-india', world: 'cryptotax', name: 'India crypto tax', h1: 'How much crypto tax do you owe?', line: 'Type your sales and see the tax under the Indian rules for 2026-27.', title: 'India Crypto Tax Calculator 2026-27' },
  { slug: 'telegram-bot-cost', world: 'autoforward', name: 'Telegram bot cost', h1: 'What would your bot cost?', line: 'Tick what it should do and watch the price add up.', title: 'Telegram Bot Cost Calculator' },
] as const;
export const toolOf = (slug: string) => tools.find((t) => t.slug === slug)!;
