/* The loose pen sketches (public/img/sk/*.svg) are drawn line by line, so they are put inline in the page. This puts
   one in its box, whole and visible (as it stays with reduced motion), and gives back its lines for a page to draw. */
export async function loadSketch(box: HTMLElement): Promise<SVGPathElement[]> {
  try {
    const t = await (await fetch('/' + box.dataset.src)).text();
    if (!box.isConnected) return [];
    box.innerHTML = t;
    const ps = Array.from(box.querySelectorAll('path'));
    ps.forEach(p => p.setAttribute('pathLength', '1'));
    return ps;
  } catch { return []; }
}
