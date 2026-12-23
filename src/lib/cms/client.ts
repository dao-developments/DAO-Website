'use client';
/* Changed wordings and photos for the parts that run in the browser (header, menu, form notes, project buttons). The layout
   writes only what an editor changed into <script id="cms-words">, so an untouched site sends nothing. React parts get the
   same list from CmsWords, so the server's HTML and the browser agree. */
import { createContext, useContext } from 'react';
import type { Locale } from '../i18n';
import { like, plain } from './plain.mjs';
import type { Changed } from './shared';
export type { Changed } from './shared';
export const NONE: Changed = { words: {}, pics: {} };
export const Ctx = createContext<Changed>(NONE);
const pick = (c: Changed, t: string) => { const p = plain(t); return p !== null && p in c.words ? like(t, c.words[p]) : t; };
/** in a React part: const { cw, cpic } = useCms(locale) */
export const useCms = (l: Locale) => { const c = useContext(Ctx); return { cw: (en: string, ar: string) => pick(c, l === 'ar' ? ar : en), cpic: (p: string) => c.pics[p] ?? p }; };
/** in a motion file, after the page is in the browser */
export const now = (): Changed => { try { return JSON.parse(document.getElementById('cms-words')?.textContent || '') as Changed; } catch { return NONE; } };
export const cw = (en: string, ar: string, l: Locale | 'en' | 'ar') => pick(now(), l === 'ar' ? ar : en);
