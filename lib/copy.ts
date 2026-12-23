/* the clipboard API is missing in some in-app browsers (Telegram, Instagram), so there is an old-school fallback */
export async function copyText(t: string) {
  try { await navigator.clipboard.writeText(t); return true; } catch { /* fall through */ }
  const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.append(a); a.select();
  let ok = false; try { ok = document.execCommand('copy'); } catch { /* nothing left to try */ }
  a.remove(); return ok;
}
