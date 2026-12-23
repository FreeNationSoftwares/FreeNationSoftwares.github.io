/* labels inside the 3D scenes are drawn with the site's fonts, so those have to be there first */
export const fonts = () => Promise.race([
  Promise.all(['800 40px "Gabarito Variable"', '600 20px "Geist Variable"', '500 40px "Bodoni Moda Variable"'].map((f) => document.fonts.load(f, 'Aa₮₿%'))).catch(() => {}),
  new Promise((r) => setTimeout(r, 2500)),
]);
export function canGL() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2')); } catch { return false; } }
