/* Every change goes through here before it is kept: it must fit the form (schema.mjs), and nobody can slip code into a page.
   `before` is the entry as it was; a value that did not change is always accepted, so old content never gets in the way. */
/* eslint-disable @typescript-eslint/no-explicit-any */
import fs from 'node:fs';
import path from 'node:path';
import type { Doc } from './db';
import type { Role } from './auth';
import { Refuse } from './entries';
import * as S from './schema.mjs';

type T = Record<string, any>;
const TYPES = S.TYPES as Record<string, T>;
/* the few harmless tags some old texts hold */
const code = (s: string) => { const t = s.replace(/<\/?(em|b|i|strong|br|small|sup|sub)\s*\/?>/gi, ''); return /<\s*[a-z!\/?]|\bon\w{3,}\s*=\s*["'\w(]|javascript\s*:|vbscript\s*:|data\s*:\s*text/i.test(t) || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\ue000-\uf8ff]/.test(t); };
const LINKS = /^(href|url|linkEn|linkAr|pdf|founderLinks|oldUrl)$/, goodLink = (s: string) => s === '' || /^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)[^\s<>"'`]*$/i.test(s);
const KEY = /^[\w.\- ]{1,120}$/, SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const same = (a: any, b: any) => a === b || JSON.stringify(a) === JSON.stringify(b);
const plain = (v: any) => !!v && typeof v === 'object' && !Array.isArray(v);
const values = (o: T) => (o.options?.list as any[] | undefined)?.map(x => (typeof x === 'object' ? x.value : x));

export function check(d: any, before: Doc | null, role: Role): Doc {
  if (!plain(d) || !TYPES[d._type] || TYPES[d._type].type !== 'document' || typeof d._id !== 'string' || !/^[\w-]{1,120}$/.test(d._id)) throw new Refuse('This does not belong here.');
  if (JSON.stringify(d).length > 1_500_000) throw new Refuse('This page holds too much text.');
  const bad = (at: string, why: string) => { throw new Refuse(`${at}: ${why}`); };

  const text = (v: any, old: any, t: T, at: string) => {
    if (typeof v !== 'string') return bad(at, 'should be a text.'); if (v === old) return;
    if (v.length > 60_000) bad(at, 'is too long.');
    if (code(v)) bad(at, 'web code is not accepted here. Please use plain words.');
    if (LINKS.test(t.name ?? '') && !goodLink(v)) bad(at, 'a link starts with https:// or, on this website, with /');
    if (t.type === 'date' && v && !/^\d{4}-\d\d-\d\d$/.test(v)) bad(at, 'should be a date.');
    const L = values(t); if (L && v !== '' && !L.includes(v)) bad(at, 'choose one of the list.');
  };
  const photo = (v: any, old: any, at: string) => {
    if (!plain(v) || v._type !== 'photo') return bad(at, 'should be a photo.');
    for (const k of Object.keys(v)) if (!['_type', '_key', 'path', 'hotspot', 'roofTop'].includes(k)) bad(at, 'should be a photo.');
    const p = v.path; if (p !== undefined && p !== old?.path && (typeof p !== 'string' || !/^\/?(media\/[0-9a-f]{24}-\d+x\d+\.(webp|svg)|(img|video)\/[\w\-./]+)$/.test(p) || p.includes('..') || (!/^\/?media\//.test(p) && !fs.existsSync(path.join(process.cwd(), 'public', p))))) bad(at, 'this photo is not in the website.');
    const n = (x: any) => typeof x === 'number' && x >= 0 && x <= 1; if (v.hotspot !== undefined && !same(v.hotspot, old?.hotspot) && !(plain(v.hotspot) && n(v.hotspot.x) && n(v.hotspot.y) && Object.keys(v.hotspot).length === 2)) bad(at, 'the point to keep in view is not right.');
    if (v.roofTop !== undefined && v.roofTop !== old?.roofTop && !n(v.roofTop)) bad(at, 'the top edge is not right.');
  };
  const block = (v: any, old: any, t: T, at: string) => {
    if (!Array.isArray(v.children) || (v.markDefs !== undefined && !Array.isArray(v.markDefs))) return bad(at, 'should be a paragraph.');
    for (const k of Object.keys(v)) if (!['_type', '_key', 'style', 'listItem', 'level', 'children', 'markDefs'].includes(k)) bad(at, 'should be a paragraph.');
    if (v.style !== undefined && !(t.styles as T[]).some(s => s.value === v.style) && v.style !== old?.style) bad(at, 'this kind of paragraph is not used here.'); if (v.listItem !== undefined && v.listItem !== 'bullet') bad(at, 'should be a bullet.');
    const marks = new Set(['strong', 'em']);
    for (const m of v.markDefs ?? []) { if (!plain(m) || m._type !== 'link' || !/^[\w-]{1,40}$/.test(m._key)) return bad(at, 'should be a link.'); const o = old?.markDefs?.find((x: any) => x._key === m._key); if (m.href !== o?.href && (typeof m.href !== 'string' || !goodLink(m.href))) bad(at, 'a link starts with https:// or, on this website, with /'); marks.add(m._key); }
    for (const c of v.children) if (!plain(c) || c._type !== 'span' || typeof c.text !== 'string' || c.text.length > 60_000 || (c.marks !== undefined && !(Array.isArray(c.marks) && c.marks.every((x: any) => marks.has(x))))) bad(at, 'should be a paragraph.');
  };
  const object = (v: any, old: any, t: T, at: string, top = false) => {
    if (!plain(v)) return bad(at, 'is not right.'); const F = S.fieldsOf(t) as T[] | null; if (!F) return bad(at, 'is not right.');
    for (const k of Object.keys(v)) {
      if (k === '_type') { if (v._type !== (t.name && TYPES[t.name] === t ? t.name : v._type) || typeof v._type !== 'string' || !KEY.test(v._type)) bad(at, 'is not right.'); continue; }
      if (k === '_key' || (k === '_id' && top)) continue;
      const x = F.find(q => q.name === k); if (!x) { if (same(v[k], old?.[k])) continue; return bad(at, `there is no box called ${k}.`); }
      const label = x.title ? `${top ? '' : at + ', '}${x.title}` : at, fixed = x.hidden === true || x.readOnly === true;
      if (fixed && old && !same(v[k], old[k])) { if (!(k === 'oldAddresses')) return bad(label, 'cannot be changed.'); }
      value(v[k], old?.[k], x, label);
    }
    if (old) for (const x of F) if ((x.hidden === true || x.readOnly === true) && old[x.name] !== undefined && v[x.name] === undefined) bad(at, 'a part that cannot be changed is missing.');
  };
  const value = (v: any, old: any, t: T, at: string): void => {
    if (v === undefined) return; if (same(v, old)) return;
    const k = S.kindOf(t);
    if (k === 'photo') return photo(v, old, at);
    if (k === 'block') return block(v, old, t, at);
    if (k === 'boolean') { if (typeof v !== 'boolean') bad(at, 'should be yes or no.'); return; }
    if (k === 'number') { if (typeof v !== 'number' || !Number.isFinite(v)) bad(at, 'should be a number.'); if ((t.min !== undefined && v < t.min) || (t.max !== undefined && v > t.max)) bad(at, `should be from ${t.min ?? '0'} to ${t.max}.`); return; }
    if (k === 'slug') { if (!plain(v) || typeof v.current !== 'string' || v.current.length > 120 || (v.current && !SLUG.test(v.current))) bad(at, 'use small English letters, numbers and dashes, such as royal-art-museum.'); return; }
    if (k === 'geopoint') { if (!plain(v) || typeof v.lat !== 'number' || typeof v.lng !== 'number' || Math.abs(v.lat) > 90 || Math.abs(v.lng) > 180) bad(at, 'should be a place on the map.'); return; }
    if (k === 'reference') { if (!plain(v) || typeof v._ref !== 'string' || !/^[\w-]{1,120}$/.test(v._ref)) bad(at, 'should be something on the website.'); return; }
    if (k === 'array') {
      if (!Array.isArray(v) || v.length > 1500) return bad(at, 'should be a list.'); if (t.max && v.length > t.max) bad(at, 'holds too many.');
      const was = new Map<string, any>((Array.isArray(old) ? old : []).filter(plain).map((x: any) => [x._key, x])), keys = new Set<string>();
      for (const [i, x] of v.entries()) {
        const M = S.memberOf(t, x) as T | undefined, here = `${at} ${i + 1}`; if (!M) { if (Array.isArray(old) && old.some(o => same(o, x))) continue; return bad(here, 'does not belong in this list.'); }
        if (!plain(x)) { if (!(Array.isArray(old) && old.includes(x))) value(x, undefined, { ...M, name: M.name ?? t.name, options: t.options }, here); continue; }
        if (typeof x._key !== 'string' || !KEY.test(x._key) || keys.has(x._key)) return bad(here, 'is there twice.'); keys.add(x._key); const o = was.get(x._key);
        if (x._type === 'html' && role !== 'admin' && !same(x, o)) bad(here, 'only an administrator can add or change embedded code.');
        if (x._type === 'html' && role === 'admin') { if (typeof x.code !== 'string' || x.code.length > 60_000) bad(here, 'is too long.'); continue; }
        value(x, o, M, here);
      }
      if ((t.locked || t.fixed) && Array.isArray(old) && (old.length !== v.length || old.some(o => !keys.has(o._key)) || (t.locked && old.some((o, i) => o._key !== v[i]._key)))) bad(at, 'nothing can be added to or taken out of this list.');
      return;
    }
    if (k === 'object') return object(v, old, t, at);
    return text(v, old, t, at);
  };
  object(d, before, TYPES[d._type], String(TYPES[d._type].title), true);
  if (before && (d._id !== before._id || d._type !== before._type)) throw new Refuse('This does not belong here.');
  return d as Doc;
}

export const nameOf = (d: T): string => d.nameEn || d.titleEn || d.nameAr || d.titleAr || ({ home: 'Home page', services: 'Expertise page: services' } as Record<string, string>)[d.title] || d.title || (d._type === 'ordering' ? 'Order of the list' : String(TYPES[d._type]?.title ?? d._type));
/** what is still missing before visitors may see it, or null */
export function missing(d: Doc, all: Doc[]): string | null {
  const F = TYPES[d._type].fields as T[], n = nameOf(d);
  for (const x of F) if (x.required) { const v = d[x.name]; if (v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length) || (x.type === 'slug' && !v?.current)) return `${n}: please fill in "${x.title}".`; }
  const s = d.slug?.current; if (s && all.some(o => o._id !== d._id && o._type === d._type && o.slug?.current === s && (d._type !== 'post' || o.language === d.language))) return `${n}: the page address "${s}" is already used. Choose another one.`;
  if (d._type === 'project' && d.layout === 'case' && !d.caseStudy?.hero?.path) return `${n}: a case study needs an opening photo.`;
  return null;
}
