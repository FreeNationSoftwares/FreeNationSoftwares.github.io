'use client';

import { useRef, useState } from 'react';

/* short films of the running products, loaded only when asked for */
export const FILMS = ['autoforward', 'cryptora', 'sillage', 'dewra', 'shine', 'unpass'];
const SEE: Record<string, string> = {
  autoforward: 'Switching a setup on, opening its rules and picking an AI rewrite.',
  cryptora: 'The homepage, a customer checkout and the merchant dashboard.',
  sillage: 'Eight hours of a perfume in one scroll, then the scent finder.',
  dewra: 'A tablet dissolves as you scroll, in two minutes of page time.',
  shine: 'A booking, with the price changing at every choice.',
  unpass: 'A tour of the kitchen, then a locked PDF loses its password without leaving the device.',
};
export default function Real({ id, name, label = 'Watch it run' }: { id: string; name: string; label?: string }) {
  const box = useRef<HTMLDialogElement>(null), [open, setOpen] = useState(false);
  return (
    <>
      <button className="btn btn-g" onClick={() => { setOpen(true); box.current?.showModal(); }}>{label}</button>
      <dialog ref={box} className="real" aria-label={`${name}, the real app`} onClose={() => setOpen(false)} onClick={(e) => { if (e.target === box.current) box.current?.close(); }}>
        {open && <div>
          <video src={`/real/${id}.mp4`} poster={`/real/${id}.webp`} width={540} height={1168} autoPlay muted loop playsInline controls controlsList="nodownload nofullscreen" disablePictureInPicture />
          <section><h2>{name}, running</h2><p>{SEE[id]}</p><p>Filmed on the real product with sample data.</p><button className="btn btn-p" onClick={() => box.current?.close()}>Close</button></section>
        </div>}
      </dialog>
    </>
  );
}
