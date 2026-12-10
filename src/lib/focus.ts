import focus from '../../content/focus.json';

/** [fx, fy, top?] for an image: the subject's centre (0-1) and, where open sky sits above a building, its top edge */
export type Focus = [number, number, number?];
const F = focus as unknown as Record<string, Focus>;
export const getFocus = (src: string): Focus | undefined => F[src.replace(/^\//, '')];

/**
 * object-position for an object-fit:cover image in a box of the given size, so the subject stays in view
 * and a roofline is never cut. Same maths as the prototype's fitImg().
 */
export function coverPosition(f: Focus | undefined, natW: number, natH: number, boxW: number, boxH: number): string {
  if (!f || !natW || !natH || !boxW || !boxH) return '50% 50%';
  const s = Math.max(boxW / natW, boxH / natH), w = natW * s, h = natH * s, dx = w - boxW, dy = h - boxH;
  const clamp = (v: number) => Math.min(1, Math.max(0, v));
  const px = dx > 1 ? clamp((f[0] * w - boxW / 2) / dx) * 100 : 50;
  let py = dy > 1 ? clamp((f[1] * h - boxH / 2) / dy) * 100 : 50;
  if (f[2] && dy > 1) py = Math.min(py, ((f[2] * 0.6 * h) / dy) * 100);
  return `${px.toFixed(1)}% ${py.toFixed(1)}%`;
}
