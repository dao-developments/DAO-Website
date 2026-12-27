/* Photo addresses. A photo that nobody has replaced keeps its file in /public (with the sized copies made for it). A photo put
   in through /admin is served from /media: the original stays stored untouched, and the visitor gets a WebP no wider than asked
   for (src/lib/admin/media.ts). Safe for browser code: no content is imported here. */
export const isUpload = (src?: string) => !!src && src.startsWith('/media/');
/** a site path with its leading slash; a full address stays as it is */
export const abs = (p: string) => (/^(https?:)?\/\//.test(p) || p.startsWith('/') ? p : '/' + p);
/** the photo at a width: the copy <name>-<width>.webp */
export const sized = (src: string, w: number) => (/\.svg$/.test(src) && isUpload(src) ? src : `${src.replace(/\.webp$/, '')}-${w}.webp`);
/** a blurred copy of an uploaded photo; the site's own photos have theirs ready */
export const soft = (src: string, px: number) => (isUpload(src) ? sized(src, 0).replace(/-0\.webp$/, `-soft${px}.webp`) : undefined);
/** width and height, read from an uploaded photo's name (…-1920x1080.webp) */
export const uploadSize = (src: string): [number, number] | undefined => { const r = isUpload(src) && /-(\d+)x(\d+)\.\w+/.exec(src); return r ? [+r[1], +r[2]] : undefined; };
