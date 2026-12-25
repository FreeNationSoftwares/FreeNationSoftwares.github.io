/* long case studies. Facts and dates come from the projects' own code history. */
export type Story = { id: string; title: string; seo: string; lead: string; facts: [string, string][]; parts: { h: string; p: string[]; demo?: boolean; list?: [string, string][] }[]; dates: [string, string][] };
export const stories: Story[] = [
  {
    id: 'cryptora', title: 'A payment gateway that never touches the money', seo: 'Case Study: Building a Non-Custodial Crypto Payment Gateway',
    lead: 'Cryptora lets a shop take crypto without handing its money to a middleman. That one rule made everything else harder.',
    facts: [['7', 'networks for USDT and USDC'], ['350+', 'automated tests'], ['0', 'private keys stored']],
    parts: [
      { h: 'The problem', p: ['Most crypto gateways collect the customer’s coins first and pay the shop later. The shop has to trust them and wait.', 'I wanted the payment to land in the shop’s own wallet, and still be sure which order it was for.'] },
      { h: 'One wallet, many customers', p: ['A blockchain transfer shows an address and an amount. It does not show an order number. If two people pay 250 USDT to the same wallet, nothing says who is who.', 'So every open order gets an amount that no other open order has. The difference is tiny for the customer and it tells the gateway exactly which order was paid.'], demo: true },
      { h: 'What broke, and how I fixed it', p: [], list: [
        ['The network forgot its past', 'Public BNB nodes delete old records. When my checker fell behind, the node refused to answer and the checks stopped. Now it finds the oldest record the node still has, carries on from there, and shows the merchant every order that was open during the gap.'],
        ['One frozen check blocked all the others', 'A check that was cut off halfway kept its lock, so every later check thought it was still running. Now a check that has been silent for five minutes loses its lock.'],
        ['A safety feature ate the server', 'API keys are verified with a slow method on purpose, because that stops guessing. Shops that asked every few seconds made the server do it again and again. A key that has just passed is now remembered for a short time.'],
      ] },
      { h: 'The rules I did not bend', p: ['It never guesses. A payment that could belong to two orders goes to a person.', 'It never asks for a seed phrase or a private key. A shop gives a receiving address and nothing else.', 'It never trusts the customer’s browser. A payment counts only after the blockchain itself confirms it.'] },
      { h: 'Where it is now', p: ['Cryptora is live. It has a hosted checkout, payment links, subscriptions, refunds, team accounts, signed webhooks, and plugins for WooCommerce and WHMCS.'] },
    ],
    dates: [['9 Dec', 'Payment checks running on a test network'], ['11 Dec', 'Real coins switched on, with refunds, subscriptions and a WooCommerce plugin'], ['12 Dec', 'Two-step login, address lock and status page'], ['22 Dec', 'New neon design for the whole site'], ['23 Dec', 'Moved to a new host, WHMCS plugin added']],
  },
  {
    id: 'autoforward', title: 'A bot that works all day on one small server', seo: 'Case Study: Building a Telegram Forwarding SaaS',
    lead: 'Copying posts from one Telegram channel to another sounds simple. Doing it all day, for paying strangers, on one small server is not.',
    facts: [['24/7', 'running on one server'], ['13,000', 'lines of TypeScript'], ['3', 'ways to pay: Stars, USDT, USDC']],
    parts: [
      { h: 'The problem', p: ['People who run Telegram channels copy posts by hand, remove links, fix names and post again. Some do it for hours a day.', 'AutoForward AI does it for them, with rules for what to copy and how to change it.'] },
      { h: 'Fitting many users into little memory', p: ['Each connected account wants to keep its full list of chats in memory. With enough users, the small server fills up and the bot restarts.', 'So the bot now keeps only the chats that a setup really uses. It closes connections nobody has used for five minutes, and big files pass through the disk instead of memory. It also warns the admin before memory or disk runs out.'] },
      { h: 'When a payment is a little short', p: ['Exchanges take a fee out of the transfer, so a customer who sends the right amount can still arrive a few cents short. Refusing that payment would be unfair. Accepting anything would be careless.', 'These are the rules it follows. Move the slider to be the customer.'], demo: true },
      { h: 'What broke, and how I fixed it', p: [], list: [
        ['The safety net caught the wrong thing', 'Each update is tested right after it goes in, and the old version comes back if the new one does not start. Once it brought the old version back although the new one was fine. The check was wrong, not the update, so I fixed the check.'],
        ['Closing a door someone had just opened', 'The bot closes idle connections to save memory. It could close one that a user had started using a moment before. It now looks again just before closing.'],
      ] },
      { h: 'Where it is now', p: ['AutoForward AI is live and has paying users. A Mini App inside Telegram puts every setup, setting and recent post on one screen.'] },
    ],
    dates: [['11 Dec', 'USDT and USDC payments added, memory use cut'], ['11 Dec', 'Yearly plan and a daily report for the admin'], ['12 Dec', 'Short and extra payments handled, shorter activity list']],
  },
  {
    id: 'unpass', title: 'A PDF app that never sees your files', seo: 'Case Study: Building a Privacy-First PDF App for Google Play',
    lead: 'Every PDF tool has to answer one question: where does my file go? For PDF Kitchen the answer is nowhere.',
    facts: [['178', 'countries on Google Play'], ['0', 'files uploaded'], ['18', 'PDF and photo tools']],
    parts: [
      { h: 'The problem', p: ['People unlock bank statements, sign contracts and shrink ID photos with free websites. Most of those sites send the file to a server first.', 'I wanted the same tools with the file staying on the phone.'], demo: true },
      { h: 'What broke, and how I fixed it', p: [], list: [
        ['It worked for me and crashed for users', 'The test version was fine, but the Play Store version crashed as it opened. Android shrinks an app before release, and it had thrown away a piece that the ads library needed. I kept that piece, and added a robot that opens the app on a virtual phone to catch this before a release.'],
        ['Too many permissions', 'Google Play is strict about apps that ask to see all your photos. The app now uses the phone’s own photo picker, so it sees only the pictures you choose.'],
        ['One download for every phone', 'The first file carried code for every type of phone. It is now split, so each phone downloads only its own part.'],
      ] },
      { h: 'A name people look for', p: ['The app was born as Unpass. The name made sense to me, but nobody searching for PDF tools types it, and it says nothing about the other seventeen things the app can do.', 'So in December it became PDF Kitchen, with a small chef as its face, a new home screen and seven languages. The app underneath and everyone’s files stayed the same.'] },
      { h: 'Growing without a budget', p: ['There is a companion website with the same tools, written so that people find it when they search for a task. The app earns with ads that appear after a job is finished, not in the middle of it.'] },
      { h: 'Where it is now', p: ['It is live on Google Play and on the web. It started with two tools and now has eighteen, plus a camera scanner that finds the edges of a page by itself.'] },
    ],
    dates: [['10 Oct', 'First version: unlock and protect a PDF'], ['13 Oct', 'Version 1.0.1 with PDF to image'], ['6 Nov', 'Dark mode and seven new tools'], ['12 Nov', 'Camera scanner'], ['23 Dec', 'New design, new icon, open any PDF with the app'], ['25 Dec', 'New name PDF Kitchen, a chef for an icon and seven languages']],
  },
];
