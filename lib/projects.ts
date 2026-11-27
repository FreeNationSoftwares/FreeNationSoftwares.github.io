export type Project = {
  id: string;
  name: string;
  kind: string;
  plat: string;
  status: 'live' | 'test' | 'build';
  year: string;
  accent: string;
  icon: string;
  desc: string;
  stack: string[];
  links: { label: string; href: string }[];
  metric?: { v: string; l: string }[];
};

export const EMAIL = 'FreeNationSoftwares@gmail.com';
export const GITHUB = 'https://github.com/FreeNationSoftwares';

export const projects: Project[] = [
  {
    id: 'unpass',
    name: 'Unpass',
    kind: 'Privacy-first PDF & photo toolkit',
    plat: 'Web + Android',
    status: 'live',
    year: '2026',
    accent: '#2f6bff',
    icon: '📄',
    desc: 'Unlock, merge, compress and convert PDFs and images, with every file processed on the device and never uploaded. It is live as a website and as a native Android app, with AdMob monetization and SEO-led growth.',
    stack: ['Android', 'Web', 'On-device processing', 'AdMob', 'SEO'],
    links: [
      { label: 'Visit site', href: 'https://unpasstools.com' },
      { label: 'Google Play', href: 'https://play.google.com/store/apps/details?id=com.unpassapp.unpass' },
    ],
    metric: [
      { v: '178', l: 'countries on Play' },
      { v: '0', l: 'files uploaded' },
    ],
  },
  {
    id: 'autoforward',
    name: 'AutoForward AI',
    kind: 'Telegram auto-forwarding SaaS',
    plat: 'Telegram bot',
    status: 'live',
    year: '2026',
    accent: '#2aabee',
    icon: '🤖',
    desc: 'A commercial Telegram forwarding bot with rules, filters, text edits, scheduling, free trials and Telegram Stars billing. It runs 24/7 on a VPS and already has paying users.',
    stack: ['Node.js', 'TypeScript', 'Telegraf', 'Telegram Stars', 'VPS'],
    links: [{ label: 'Open bot', href: 'https://t.me/MsgForwarderAi_bot' }],
    metric: [
      { v: '24/7', l: 'uptime on VPS' },
      { v: 'Paid', l: 'subscriptions live' },
    ],
  },
  {
    id: 'rugguard',
    name: 'RugGuard',
    kind: 'Crypto scam checker + whale tracker',
    plat: 'Telegram Mini App',
    status: 'live',
    year: '2026',
    accent: '#f5c518',
    icon: '🛡️',
    desc: 'It scans any token for rug-pull and scam signals across chains and tracks whale wallets in real time. It is an all-in-one Telegram Mini App running serverless on Cloudflare, with an admin panel.',
    stack: ['Mini App', 'Cloudflare Workers', 'Web3', 'TON'],
    links: [{ label: 'Open app', href: 'https://t.me/RugGuardKuroBot' }],
  },
  {
    id: 'jyotara',
    name: 'Jyotara',
    kind: 'AI astrology & kundli',
    plat: 'Android (Flutter)',
    status: 'test',
    year: '2026',
    accent: '#9b6bff',
    icon: '✨',
    desc: 'A premium app that combines Vedic and Western astrology with an AI Guru chat, meditation music and hand-crafted cosmic visuals. It has region-based subscriptions, rewarded unlocks, AdMob mediation and remote config through a Cloudflare Worker.',
    stack: ['Flutter', 'AI / LLM', 'Play Billing', 'AdMob Mediation', 'Cloudflare'],
    links: [],
    metric: [
      { v: '2', l: 'astrology systems' },
      { v: '3', l: 'subscription tiers' },
    ],
  },
  {
    id: 'calcx',
    name: 'CalcX Vault',
    kind: 'Calculator-disguised secure vault',
    plat: 'Android (Flutter)',
    status: 'test',
    year: '2026',
    accent: '#ff8a00',
    icon: '🔐',
    desc: 'A real working calculator that hides an AES-256 encrypted vault for photos, videos and files. It has a decoy PIN, fingerprint unlock, intruder selfie, icon disguise and a private ad-blocking browser.',
    stack: ['Flutter', 'AES-256', 'Biometrics', 'CI/CD'],
    links: [],
  },
  {
    id: 'autopost',
    name: 'AutoPost Engine',
    kind: 'AI news-to-post automation',
    plat: 'GitHub Actions',
    status: 'live',
    year: '2026',
    accent: '#22c55e',
    icon: '📈',
    desc: 'A hands-free content engine that finds the day\'s biggest crypto story, writes a post with AI and publishes it to Binance Square and X. It costs $0 to host.',
    stack: ['GitHub Actions', 'Claude AI', 'Automation'],
    links: [],
  },
  {
    id: 'shine',
    name: 'Shine Society',
    kind: 'Booking & lead-gen website',
    plat: 'Web',
    status: 'build',
    year: '2026',
    accent: '#10b981',
    icon: '🧽',
    desc: 'A conversion-focused booking site for a US home-cleaning service, with an instant quote flow, service pages and a mobile-first layout, deployed on Vercel.',
    stack: ['Web', 'Lead gen', 'Vercel'],
    links: [],
  },
];

export const statusLabel = { live: '● LIVE', test: '◐ TESTING', build: '◆ CLIENT-STYLE' } as const;
