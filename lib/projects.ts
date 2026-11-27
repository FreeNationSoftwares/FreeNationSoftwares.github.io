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
  challenge: string;
  built: string[];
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
    challenge: 'Most PDF tools upload your private documents to a server. People wanted the same tools without the privacy risk.',
    built: ['Unlock, merge, compress, split and convert tools', 'All processing happens on the device, with no uploads', 'A website and a native Android app from one product', 'AdMob monetization and SEO-led growth'],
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
    challenge: 'Telegram channel owners waste hours copying posts between channels by hand.',
    built: ['Rule-based forwarding with filters and text edits', 'Scheduling, a free trial and paid tiers', 'Payments in Telegram Stars', 'Runs 24/7 on a VPS'],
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
    challenge: 'Memecoin traders lose money to rug pulls and can\'t easily see what large wallets are doing.',
    built: ['A token risk score built from on-chain signals', 'Whale and smart-money tracking', 'An all-in-one Telegram Mini App', 'Serverless on Cloudflare, with an admin panel'],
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
    challenge: 'Astrology apps either look cheap or give generic answers.',
    built: ['Vedic and Western charts in one app', 'An AI Guru chat for personal questions', 'Premium cosmic visuals and meditation music', 'Subscriptions, rewarded unlocks and ad mediation'],
    stack: ['Flutter', 'AI / LLM', 'Play Billing', 'AdMob Mediation', 'Cloudflare'],
    links: [],
    metric: [
      { v: '2', l: 'astrology systems' },
      { v: '3', l: 'subscription tiers' },
    ],
  },
  {
    id: 'sillage',
    name: 'Sillage',
    kind: 'Luxury perfume e-commerce',
    plat: 'Web store',
    status: 'build',
    year: '2026',
    accent: '#b08d57',
    icon: '🌹',
    desc: 'A fully animated luxury fragrance store with immersive product pages, visual scent notes, collections and a smooth bag and checkout. It was designed to feel nothing like a template store.',
    challenge: 'Most online perfume stores look like the same template, and none of them can make you feel a scent.',
    built: ['Immersive, fully animated product pages', 'Scent notes shown visually (top, heart, base)', 'Collections, bag and checkout', 'A luxury brand look unlike template stores'],
    stack: ['Web', 'Motion design', 'E-commerce'],
    links: [],
  },
  {
    id: 'dewra',
    name: 'Dewra',
    kind: 'Glutathione glow-supplement store',
    plat: 'Web store',
    status: 'build',
    year: '2026',
    accent: '#f08a9b',
    icon: '💊',
    desc: 'A D2C store for glutathione effervescent glow tablets, built to beat big-brand stores on speed and clarity. It has guest checkout, Razorpay payments and an admin panel for products, stock, orders, coupons and sales.',
    challenge: 'Big supplement brands run slow, cluttered stores that make buying harder than it should be.',
    built: ['Fast, focused product pages', 'Guest checkout with Razorpay', 'An admin panel for products, stock, orders and coupons', 'A sales dashboard'],
    stack: ['Next.js', 'Supabase', 'Razorpay', 'Vercel', 'Admin panel'],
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
    desc: 'A hands-free content engine that finds the day\'s biggest crypto story, writes a post with AI and publishes it to crypto social platforms on a schedule. It costs $0 to host.',
    challenge: 'Keeping a crypto page active needs fresh, accurate posts every day, which takes hours.',
    built: ['Finds and ranks the day\'s biggest story', 'Writes the post with AI', 'Publishes automatically on a schedule', 'Runs on GitHub Actions at $0 hosting cost'],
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
    challenge: 'Local service businesses lose leads when booking takes too many steps.',
    built: ['An instant quote flow in under a minute', 'Service pages built for conversion', 'A mobile-first layout', 'Deployed on Vercel'],
    stack: ['Web', 'Lead gen', 'Vercel'],
    links: [],
  },
];

export const statusLabel = { live: '● LIVE', test: '◐ TESTING', build: '◆ CASE STUDY' } as const;
