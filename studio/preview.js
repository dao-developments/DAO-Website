/* "Preview": opens the page on the website with the unpublished changes. It leaves a one-time key in Sanity (a private document,
   readable only by signed-in editors and the site's own read token), which the site checks before it shows any draft.
   After "Publish" the site is told to refresh its pages. */
import { useClient } from 'sanity';
import { useEffect, useRef, useState } from 'react';

export const SITE = (process.env.SANITY_STUDIO_SITE_URL || 'https://dao-website-sfjx.netlify.app').replace(/\/$/, '');
const PAGE = { 'copy-home': '', 'copy-fixed-home': '', 'copy-fixed-site': '', 'copy-seo': '', 'copy-services': 'expertise', 'copy-fixed-about': 'about', 'copy-fixed-leadership': 'rasem-badran', 'copy-fixed-school-of-thought': 'school-of-thought', 'copy-fixed-people': 'people', 'copy-fixed-expertise': 'expertise', 'copy-fixed-awards': 'awards', 'copy-fixed-work': 'work', 'copy-fixed-work-page': 'work/royal-art-museum', 'copy-fixed-journal': 'journal', 'copy-fixed-blogs': 'blogs', 'copy-fixed-publications': 'publications', 'copy-fixed-careers': 'careers', 'copy-fixed-contact': 'contact' };
export function pageOf(type, id, d) {
  const s = d?.slug?.current;
  if (type === 'project') return s && 'work/' + s;
  if (type === 'post') return s && 'post/' + s;
  if (type === 'job') return s && 'careers/' + s;
  return { award: 'awards', person: 'people', book: 'publications', client: 'about' }[type] ?? PAGE[id.replace(/^drafts\./, '')];
}
const make = (lang, title) => function PreviewAction({ id, type, draft, published }) {
  const client = useClient({ apiVersion: '2025-02-19' }), [busy, setBusy] = useState(false);
  const doc = draft || published, page = pageOf(type, id, doc);
  if (type === 'post' && doc?.language && doc.language !== lang) return null;
  return {
    label: busy ? 'Opening…' : title, disabled: busy || page === undefined, title: page === undefined ? 'Give it a page address first' : 'Opens the page with your unpublished changes',
    onHandle: async () => {
      const tab = window.open('', '_blank'); setBusy(true);
      try {
        const key = Array.from(crypto.getRandomValues(new Uint8Array(24)), b => b.toString(16).padStart(2, '0')).join('');
        await client.create({ _id: 'previewkey.' + key, _type: 'previewKey' });
        const url = `${SITE}/api/preview?key=${key}&to=${encodeURIComponent(`/${lang}${page ? '/' + page : ''}`)}`;
        if (tab) tab.location.href = url; else window.open(url, '_blank');
        client.delete({ query: '*[_type == "previewKey" && _createdAt < $t]', params: { t: new Date(Date.now() - 36e5).toISOString() } }).catch(() => {});
      } catch (e) { tab?.close(); window.alert('The preview could not be opened: ' + e.message); }
      setBusy(false);
    },
  };
};
export const PreviewEn = make('en', 'Preview in English'), PreviewAr = make('ar', 'Preview in Arabic');

/* Publish, then tell the site. The site asks Sanity itself what changed, so this needs no secret. */
export const publishAndRefresh = original => function PublishAction(props) {
  const r = original(props), rev = props.published?._rev, last = useRef(rev);
  useEffect(() => {
    if (last.current === rev) return; last.current = rev;
    if (rev && Date.now() - Date.parse(props.published._updatedAt) > 12e4) return; // only opened, not published just now
    const t = setTimeout(() => fetch(`${SITE}/api/revalidate`, { method: 'POST', mode: 'no-cors' }).catch(() => {}), 1500);
    return () => clearTimeout(t);
  }, [rev]); // eslint-disable-line
  return r;
};
