import { cms } from './cms';

/** [fx, fy, top?] for an image: the subject's centre (0-1) and, where open sky sits above a building, its top edge */
import type { Focus } from './cover';
export type { Focus };
export const getFocus = (src: string): Focus | undefined => cms().focus[src.replace(/^\//, '')] as unknown as Focus | undefined;

export { coverPosition } from './cover';
