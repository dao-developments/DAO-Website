/* A page's entrance plays once the visitor can see the page: after the preloader on a first visit,
   or as the curtain opens after a page change (src/components/site/Curtain.tsx). */
export function whenShown(cb: () => void): () => void {
  const pre = document.getElementById('pre');
  const wait = (ev: string) => { document.addEventListener(ev, cb, { once: true }); return () => document.removeEventListener(ev, cb); };
  if (pre && !pre.hasAttribute('data-done')) return wait('dao:pre');
  if (document.documentElement.dataset.curtain) return wait('dao:reveal');
  cb();
  return () => {};
}
