import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Page not found | FreeNation Softwares', robots: { index: false } };

export default function NotFound() {
  return (
    <main className="nf"><div className="wrap">
      <h1 className="h1">This page rolled away.</h1>
      <p>The address may be old or mistyped. Everything else is still on the pile.</p>
      <div className="acts"><a className="btn btn-p" href="/">Go to the homepage</a><a className="btn btn-g" href="/#contact">Contact me</a></div>
    </div></main>
  );
}
