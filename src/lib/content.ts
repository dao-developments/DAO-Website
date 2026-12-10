import home from '../../content/home.json';
import work from '../../content/work.json';
import workAr from '../../content/work-ar.json';
import type { Text } from './i18n';

export type Home = typeof home;
export const getHome = (): Home => home;

/* ---- projects (content/work.json) ---- */
type RawProject = { n: string; s: string; c: string[]; src?: string; img?: string[]; hq?: number | boolean; new?: boolean; f?: Record<string, string>; d?: string[] };
type ArEntry = { t?: string; f?: [string, string][]; a?: [string, string[]][] };
export type Project = {
  slug: string; name: Text; sectors: string[]; images: string[]; facts: Record<string, string>; arFacts: [string, string][];
  lead: Text; body: Text; oldUrl?: string;
};
const AR = workAr as unknown as Record<string, ArEntry>;
const RAW = (work as unknown as { cats: [string, string][]; p: RawProject[] });

export const sectors = RAW.cats;
export const getProjects = (): Project[] => RAW.p.map(p => {
  const a = AR[p.s] || {};
  const arBody = (a.a || []).flatMap(([, ps]) => ps).join('\n\n');
  return {
    slug: p.s, name: { en: p.n, ar: a.t || p.n }, sectors: p.c, images: (p.img || []).map(i => '/' + i), facts: p.f || {}, arFacts: a.f || [],
    lead: { en: p.d?.[0] || '', ar: '' }, body: { en: p.d?.[1] || '', ar: arBody }, oldUrl: p.src,
  };
});
export const getProject = (slug: string) => getProjects().find(p => p.slug === slug);
