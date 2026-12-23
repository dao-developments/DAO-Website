/* What the browser needs of the editor's changes: the header, the menu and a few notes (see client.ts, shared.ts). */
import type { Locale } from '../i18n';
import { MENU, MENU_FOOT, NAV, isGroup } from '../nav';
import { cms, pic, tx } from '.';
import { BROWSER_TEXTS, type Changed } from './shared';
import { plain } from './plain.mjs';

const TEXTS: [string, string][] = [...NAV.flatMap(n => [n.label, ...(isGroup(n) ? n.tabs.map(t => t.label) : [])]).map(t => [t.en, t.ar] as [string, string]), ...MENU.map(m => [m.label.en, m.label.ar] as [string, string]),
  [MENU_FOOT.cities.en, MENU_FOOT.cities.ar], [MENU_FOOT.line.en, MENU_FOOT.line.ar], ...BROWSER_TEXTS];
const PICS = [...['g', 'w'].flatMap(k => ['en', 'ar'].map(l => `/img/logo-${k}-${l}.png`)), ...MENU.map(m => m.img), '/img/gm-hq.svg'];

export function browserWords(l: Locale): Changed {
  const words: Changed['words'] = {}, pics: Changed['pics'] = {}, w = cms().words[l];
  for (const [en, ar] of TEXTS) { tx(en, ar, l); const k = plain(l === 'ar' ? ar : en); if (k !== null && k in w) words[k] = w[k]; }
  for (const p of PICS) { const u = pic(p); if (u !== p) pics[p] = u; }
  return { words, pics };
}
