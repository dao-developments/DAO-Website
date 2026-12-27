/* Click-to-edit, server half: for one page, every text and photo it may show and the place in the editor where each is kept.
   Only signed-in editors ever ask for it (/api/edit-map). The page's markup carries nothing for this: EditMode matches what is on
   the screen against this list. */
import { draftDocs, shape, photoSrc } from '.';
import { bare } from './find';
import INS from '../../../content/insight-images.json';

/* eslint-disable @typescript-eslint/no-explicit-any */
type Doc = Record<string, any>;
export type EditMap = {
  docs: [id: string, type: string, page: string][];           // page: the address of the document's own page, '' if it has none
  own: number[];                                             // the documents this page is made of
  texts: [text: string, doc: number, path: string][];
  photos: [src: string, doc: number, path: string][];
  order: Record<string, Record<string, string>>;            // type -> document id -> its place (key) in the hand-made order
};
const CODE = /^(_|slug$|key$|keyAr$|label$|path$|language$|kind$|office$|group$|oldUrl$|oldPath$|oldAddresses$|old$|name$|photo$|align$|show$|layout$|sectors$|days$|links$|of$|cardFacts$)/;
const LIST = new Set(['nameEn', 'nameAr', 'title', 'titleEn', 'titleAr', 'excerpt', 'roleEn', 'roleAr', 'officeEn', 'officeAr', 'byEn', 'byAr', 'textEn', 'textAr', 'buttonEn', 'buttonAr', 'city', 'code', 'photo', 'cover', 'logo', 'logoAr', 'photos', 'cardAr']);
const PAGE_OF: Record<string, string[]> = { '': ['home', 'fixed-home'], about: ['fixed-about'], 'rasem-badran': ['fixed-leadership'], 'school-of-thought': ['fixed-school-of-thought'], people: ['fixed-people'], expertise: ['services', 'fixed-expertise'], awards: ['fixed-awards'], work: ['fixed-work'], journal: ['fixed-journal'], blogs: ['fixed-blogs'], publications: ['fixed-publications'], careers: ['fixed-careers'], contact: ['fixed-contact'] };

export async function editMap(url: string): Promise<EditMap> {
  const docs = await draftDocs(), { focus } = shape(docs), src = photoSrc({ ...focus });
  const [, l = 'en', dir = '', slug] = url.split('/');
  const out: EditMap = { docs: [], own: [], texts: [], photos: [], order: {} };
  const id = (d: Doc) => (d._id as string).replace(/^drafts\./, '');
  const mine = (d: Doc): boolean => {
    if (d._type === 'pageCopy') return (slug ? { work: ['fixed-work-page'], post: ['fixed-journal'], careers: ['fixed-careers'] }[dir] ?? [] : PAGE_OF[dir] ?? []).some(n => id(d) === 'copy-' + n);
    if (d._type === 'faq') return dir === 'faq';
    return !!slug && d.slug?.current === slug && ({ project: 'work', post: 'post', job: 'careers' } as Record<string, string>)[d._type] === dir && (d._type !== 'post' || d.language === l);
  };
  for (const d of docs) {
    if (d._type === 'ordering') { out.order[d.of] = Object.fromEntries((d.items ?? []).map((r: Doc) => [r._ref, r._key])); continue; }
    if (!['project', 'award', 'person', 'post', 'job', 'book', 'client', 'pageCopy', 'faq'].includes(d._type)) continue;
    if (d._type === 'post' && d.language !== l) continue;
    const own = mine(d), n = out.docs.length, s = d.slug?.current;
    out.docs.push([id(d), d._type, s ? `/${l}/${({ project: 'work', post: 'post', job: 'careers' } as Record<string, string>)[d._type]}/${s}` : '']);
    if (own) out.own.push(n);
    const text = (v: string, p: string) => { const t = bare(v); if (t) out.texts.push([t, n, p]); };
    const walk = (v: any, p: string, k: string) => {
      if (v === null || v === undefined) return;
      if (typeof v === 'string') return text(v, p);
      if (Array.isArray(v)) return v.forEach((x, i) => walk(x, `${p}[${x?._key ? `_key=="${x._key}"` : i}]`, k));
      if (typeof v !== 'object') return;
      if (v._type === 'photo') { const u = src(v); for (const x of new Set([u, ...((INS as unknown as Record<string, (string | null)[]>)[u] ?? [])])) if (x) out.photos.push([x, n, p]); return; }
      if (v._type === 'block') return text((v.children ?? []).map((c: Doc) => c.text ?? '').join(''), p);
      for (const q of Object.keys(v)) if (!CODE.test(q) || (v[q]?._type === 'photo') || (q === 'name' && v._type === 'caseAward')) walk(v[q], p ? `${p}.${q}` : q, q);
    };
    for (const q of Object.keys(d)) if ((!CODE.test(q) || ['photo', 'cardFacts'].includes(q)) && (own || d._type === 'pageCopy' || d._type === 'faq' || LIST.has(q)) && !/^seo/.test(q)) walk(own || q !== 'photos' ? d[q] : d[q]?.slice(0, 1), q, q);
  }
  return out;
}
