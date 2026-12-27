/* Where the website is, which page shows a document, and the two buttons that open a page in a tab of its own with the
   unpublished changes and the real motion. They leave a one-time key in Sanity (a private document, readable only by signed-in
   editors and the site's own read token), which the site checks before it shows any draft. */
import { useClient, useDocumentOperation } from 'sanity';
import { useState } from 'react';

/** the editor lives on the website itself (/admin); on its own address it works on the site it was built for */
export const SITE = (typeof location !== 'undefined' && location.pathname.startsWith('/admin') ? location.origin : process.env.SANITY_STUDIO_SITE_URL || 'https://dao-website-sfjx.netlify.app').replace(/\/$/, '');
export const API = { apiVersion: '2025-02-19' };
export const TYPES = ['project', 'award', 'person', 'post', 'job', 'book', 'client', 'pageCopy', 'page', 'ordering', 'faq', 'company'];
/** documents there is exactly one of: no delete, no copy */
export const SINGLE = ['pageCopy', 'page', 'ordering', 'faq', 'company'];
const PAGE = { 'copy-home': '', 'copy-fixed-home': '', 'copy-fixed-site': '', company: '', faq: 'faq', 'copy-services': 'expertise', 'copy-fixed-about': 'about', 'copy-fixed-leadership': 'rasem-badran', 'copy-fixed-school-of-thought': 'school-of-thought', 'copy-fixed-people': 'people', 'copy-fixed-expertise': 'expertise', 'copy-fixed-awards': 'awards', 'copy-fixed-work': 'work', 'copy-fixed-work-page': 'work/royal-art-museum', 'copy-fixed-journal': 'journal', 'copy-fixed-blogs': 'blogs', 'copy-fixed-publications': 'publications', 'copy-fixed-careers': 'careers', 'copy-fixed-contact': 'contact', 'order-project': 'work', 'order-award': 'awards', 'order-person': 'people', 'order-client': 'about', 'order-book': 'publications' };
export const plainId = id => id.replace(/^drafts\./, '');
export function pageOf(type, id, d) {
  const s = d?.slug?.current;
  if (type === 'project') return s && 'work/' + s;
  if (type === 'post') return s && 'post/' + s;
  if (type === 'job') return s && 'careers/' + s;
  if (type === 'page') return plainId(id) === 'page-home' ? '' : plainId(id).slice(5);
  return { award: 'awards', person: 'people', book: 'publications', client: 'about' }[type] ?? PAGE[plainId(id)];
}
export const newKey = () => Array.from(crypto.getRandomValues(new Uint8Array(24)), b => b.toString(16).padStart(2, '0')).join('');
/** opens a page of the site with the unpublished changes in a new tab */
export async function openPreview(client, path) {
  const tab = window.open('', '_blank');
  try {
    const key = newKey();
    await client.create({ _id: 'previewkey.' + key, _type: 'previewKey' });
    const url = `${SITE}/api/preview?key=${key}&to=${encodeURIComponent(path)}`;
    if (tab) tab.location.href = url; else window.open(url, '_blank');
    client.delete({ query: '*[_type == "previewKey" && _createdAt < $t]', params: { t: new Date(Date.now() - 36e5).toISOString() } }).catch(() => {});
  } catch (e) { tab?.close(); window.alert('The preview could not be opened: ' + e.message); }
}
const make = (lang, title) => function PreviewAction({ id, type, draft, published }) {
  const client = useClient(API), [busy, setBusy] = useState(false), doc = draft || published, page = pageOf(type, id, doc);
  if (type === 'post' && doc?.language && doc.language !== lang) return null;
  return {
    label: busy ? 'Opening…' : title, disabled: busy || page === undefined, title: page === undefined ? 'Give it a page address first' : 'Opens the page in a new tab, with your unpublished changes and the real motion',
    onHandle: async () => { setBusy(true); await openPreview(client, `/${lang}${page ? '/' + page : ''}`); setBusy(false); },
  };
};
export const PreviewEn = make('en', 'Preview in English'), PreviewAr = make('ar', 'Preview in Arabic');

/** the old address a change leaves behind, if any */
export const leftBehind = (published, draft) => { const a = published?.slug?.current, b = draft?.slug?.current; return a && b && a !== b && !(draft.oldAddresses ?? []).includes(a) ? a : null; };
/* Publish: an address that was changed is written down first, so that the old link forwards to the new one. */
export const publishKeepingLinks = original => function PublishAction(props) {
  const r = original(props), { patch } = useDocumentOperation(props.id, props.type);
  if (!r) return r;
  return { ...r, onHandle: () => { const old = leftBehind(props.published, props.draft); if (old) patch.execute([{ setIfMissing: { oldAddresses: [] } }, { insert: { after: 'oldAddresses[-1]', items: [old] } }]); r.onHandle(); } };
};
