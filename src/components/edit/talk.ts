/* What the website and the /admin screen around it say to each other. Both are on the same address; anything else is ignored. */
import type { Item, Spot } from './tag';
/** from the website to /admin */
export type Up = { dao: 'here'; path: string } | { dao: 'open'; spot: Spot } | { dao: 'move'; item: Item; near: string; after: boolean }
  /* something new after this item (no key: at the end of the list), this item out, photos chosen for this project, a new project */
  | { dao: 'add'; item: Item } | { dao: 'drop'; item: Item } | { dao: 'photos'; id: string } | { dao: 'new'; sector: string };
/** from /admin to the website */
export type Down = { dao: 'go'; path: string } | { dao: 'again' } | { dao: 'edit'; on: boolean } | { dao: 'show'; spot: Spot };
export const say = (w: Window, m: Up | Down) => w.postMessage(m, location.origin);
export const hear = <T extends Up | Down>(from: () => Window | null | undefined, f: (m: T) => void) => {
  const on = (e: MessageEvent) => { if (e.origin === location.origin && e.source === from() && e.data && typeof e.data.dao === 'string') f(e.data as T); };
  addEventListener('message', on); return () => removeEventListener('message', on);
};
