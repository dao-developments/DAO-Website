import focus from '../../content/focus.json';

/** [fx, fy, top?] for an image: the subject's centre (0-1) and, where open sky sits above a building, its top edge */
import type { Focus } from './cover';
export type { Focus };
const F = focus as unknown as Record<string, Focus>;
export const getFocus = (src: string): Focus | undefined => F[src.replace(/^\//, '')];

export { coverPosition } from './cover';
