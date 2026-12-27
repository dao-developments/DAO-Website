/* The loose pen sketches (public/img/sk/*.svg) are drawn line by line, so they are put inline in the page. This puts
   one in its box, whole and visible (as it stays with reduced motion), and gives back its lines for a page to draw. */
import { abs, isUpload } from '@/lib/cms/photo';

export async function loadSketch(box: HTMLElement): Promise<SVGPathElement[]> {
  try {
    const src = abs(box.dataset.src!);
    /* a photo put in place of the sketch from the editor: shown whole, nothing to draw (an uploaded drawing may only be shown, never read by the page) */
    if (isUpload(src) || !/\.svg$/.test(src)) { const im = new Image(); im.src = src; im.alt = ''; im.style.cssText = 'width:100%;height:100%;object-fit:contain'; box.replaceChildren(im); return []; }
    const t = await (await fetch(src)).text();
    if (!box.isConnected) return [];
    box.innerHTML = t;
    const ps = Array.from(box.querySelectorAll('path'));
    ps.forEach(p => p.setAttribute('pathLength', '1'));
    return ps;
  } catch { return []; }
}
