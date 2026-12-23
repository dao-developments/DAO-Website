/* Photo addresses. A photo that nobody has replaced keeps its file in /public (with the sized copies made for it). A photo
   put in through the editor is served by Sanity: the original stays stored untouched, and the visitor gets a WebP/AVIF at
   quality 90, no wider than asked for. Safe for browser code: no content is imported here. */
export const CDN = 'https://cdn.sanity.io/';
export const isCdn = (src?: string) => !!src && src.startsWith(CDN);
/** a site path with its leading slash; a full address stays as it is */
export const abs = (p: string) => (/^(https?:)?\/\//.test(p) || p.startsWith('/') ? p : '/' + p);
/** the photo at a width: Sanity's own resizing, or the sized copy <name>-<width>.webp that exists for site files */
export const sized = (src: string, w: number) => (isCdn(src) ? src.replace(/([?&])w=\d+/, `$1w=${w}`) : `${src.replace(/\.webp$/, '')}-${w}.webp`);
/** width and height, read from a Sanity address (…-1920x1080.jpg, or the crop's rect=) */
/** a blurred copy of a photo from the editor (Sanity makes it); the site's own photos have theirs ready */
export const soft = (src: string, px: number) => (isCdn(src) ? src.replace('w=3200', 'w=1600') + '&blur=' + px * 6 : undefined);
export const cdnSize = (src: string): [number, number] | undefined => {
  if (!isCdn(src)) return undefined;
  const r = /[?&]rect=\d+,\d+,(\d+),(\d+)/.exec(src) || /-(\d+)x(\d+)\.\w+/.exec(src);
  return r ? [+r[1], +r[2]] : undefined;
};
