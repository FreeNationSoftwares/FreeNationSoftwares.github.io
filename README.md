# FreeNation Softwares — Portfolio

Next.js 15 · React 19 · Three.js (React Three Fiber) · GSAP + ScrollTrigger · Lenis · Framer Motion · Tailwind v4

## Deploy to GitHub Pages (one time)

1. Create a **public** repo named exactly `FreeNationSoftwares.github.io`.
2. Upload every file from this folder (including the hidden `.github` folder) to the `main` branch.
3. Repo → **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. Open the **Actions** tab and wait for "Deploy to GitHub Pages" to turn green (about 2 minutes).
5. The site goes live at **https://freenationsoftwares.github.io**

Every later push to `main` redeploys automatically.

> If you use a different repo name (e.g. `portfolio`), add `basePath: '/portfolio'` in `next.config.mjs`.

## Edit content

- Projects, links, status: `lib/projects.ts`
- App screen mockups: `components/Screens.tsx`
- Services & prices, estimator prices: `components/Sections.tsx`
- Contact links (Telegram / Fiverr / Upwork): search `TODO` in `components/Sections.tsx`

## Run locally

```bash
npm install
npm run dev
```
