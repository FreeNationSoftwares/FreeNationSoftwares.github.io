/* device frames around the images in /public/shots. The phone is sized by --w. */
export function Phone({ shot, w = 240, alt = '', eager }: { shot: string; w?: number; alt?: string; eager?: boolean }) {
  return (
    <div className="ph" style={{ ['--w' as any]: `${w}px` }}>
      <img src={`/shots/${shot}.webp`} width={520} height={1100} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" />
    </div>
  );
}

export function Wide({ shot, alt }: { shot: string; alt: string }) {
  return <div className="wide"><img src={`/shots/${shot}.webp`} width={1440} height={900} alt={alt} loading="lazy" decoding="async" /></div>;
}
