/* one colour world per project: background, text colour and the thing you can do there */
export type World = { id: string; bg: string; ink: string; verb: string; line: string; again?: number };
export const worlds: World[] = [
  { id: 'cryptora', bg: '#0a7f5f', ink: '#ffffff', verb: 'Pay with a coin', line: 'A crypto payment gateway. The customer pays in USDT or USDC, and the money lands straight in the shop’s own wallet.' },
  { id: 'bouncer', bg: '#0b6b3a', ink: '#ffffff', verb: 'Play a ball', line: 'A cricket app with ball-by-ball scores, where every four, six and wicket plays out as an animation. It speaks 8 languages.' },
  { id: 'unpass', bg: '#b8c3ff', ink: '#12143a', verb: 'Cook a PDF', line: 'Eighteen PDF and photo tools in one kitchen, on Android and the web. Files never leave the phone.' },
  { id: 'laserblitz', bg: '#3b0f73', ink: '#ffffff', verb: 'Release drones', line: 'Laser tag in your real room. Your phone camera is the blaster, and up to 10 friends can join without internet.' },
  { id: 'autoforward', bg: '#1470e8', ink: '#ffffff', verb: 'Send a post', line: 'A Telegram bot that copies posts from one channel to many, cleaned up on the way. It has paying users.' },
  { id: 'jyotara', bg: '#1c1257', ink: '#ffffff', verb: 'Spin the sky', line: 'An astrology app with birth charts, daily readings and an AI guide you can ask anything.' },
  { id: 'sillage', bg: '#a33c14', ink: '#ffffff', verb: 'Open the bottle', line: 'A perfume store for people who cannot smell a website. It shows them the notes instead.' },
  { id: 'rugguard', bg: '#ffc928', ink: '#2a1c00', verb: 'Pull the rug', line: 'It checks any token for scams before you buy, and follows what the big wallets are doing.' },
  { id: 'cryptotax', bg: '#a8ecc8', ink: '#08301f', verb: 'Cut the tax', line: 'It follows your coins across wallets and works out the Indian tax you owe on them.' },
  { id: 'dewra', bg: '#ff86ab', ink: '#3d0419', verb: 'Drop the tablet', line: 'An online store for effervescent glow tablets, with checkout, coupons and its own admin panel.' },
  { id: 'shine', bg: '#8ed2ff', ink: '#06263f', verb: 'Clean the house', line: 'A booking site for a home-cleaning service. Visitors get their exact price in under a minute.' },
  { id: 'autopost', bg: '#ff6a4d', ink: '#2c0800', verb: 'Print the news', line: 'A robot that finds the day’s biggest story, writes a post about it and publishes it on its own.' },
];
export const worldOf = (id: string) => worlds.find((w) => w.id === id)!;
