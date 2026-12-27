'use client';
/* The website inside the editor (/admin): every text and photo can be clicked. Loaded only for a signed-in editor. */
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { enableVisualEditing, type HistoryAdapterNavigate } from '@sanity/visual-editing';
import type { EditMap } from '@/lib/cms/editmap';
import { NUMBERED } from '@/lib/cms/marks';
import { tagPage } from './tag';

/* Sanity draws its outlines in blue; here they are DAO's orange */
const LOOK = 'sanity-visual-editing [data-ui="Card"]{--card-focus-ring-color:#e98700!important}';

export default function EditMode({ projectId, dataset }: { projectId: string; dataset: string }) {
  const path = usePathname(), router = useRouter();
  const nav = useRef<HistoryAdapterNavigate | null>(null), map = useRef<EditMap | null>(null), numbered = useRef<Document | null>(null), tag = useRef<() => void>(() => {}), load = useRef<() => Promise<void>>(async () => {});
  const go = useRef(router); go.current = router;

  useEffect(() => {
    let live = true, t = 0, busy = false;
    const mo = new MutationObserver(ms => { if (!busy && ms.some(m => !(m.target as Element).closest?.('sanity-visual-editing'))) later(); });
    const watch = () => mo.observe(document.body, { childList: true, subtree: true, characterData: true });
    const now = () => { if (!live || !map.current) return; busy = true; mo.disconnect(); tagPage(map.current, numbered.current, { projectId, dataset, rtl: document.documentElement.dir === 'rtl' }); busy = false; watch(); document.documentElement.setAttribute('data-edit-ready', path); };
    const later = () => { clearTimeout(t); t = window.setTimeout(now, 350); };
    tag.current = later;
    load.current = async () => {
      const [r, n] = await Promise.all([fetch(`/api/edit-map?path=${encodeURIComponent(path)}`, { cache: 'no-store' }), fetch(path, { cache: 'no-store', headers: { [NUMBERED]: path } }).then(x => (x.ok ? x.text() : ''), () => '')]);
      if (r.ok && live) { map.current = await r.json(); numbered.current = n ? new DOMParser().parseFromString(n, 'text/html') : null; later(); }
    };
    map.current = null; numbered.current = null; load.current(); addEventListener('resize', later);
    nav.current?.({ type: 'push', title: document.title, url: location.pathname + location.search + location.hash });
    return () => { live = false; clearTimeout(t); mo.disconnect(); removeEventListener('resize', later); };
  }, [path, projectId, dataset]);

  useEffect(() => {
    let t = 0;
    return enableVisualEditing({
      zIndex: 2147480000,
      history: {
        subscribe: n => { nav.current = n; n({ type: 'replace', title: document.title, url: location.pathname + location.search + location.hash }); return () => { nav.current = null; }; },
        update: u => { if (u.type === 'pop') go.current.back(); else if (u.type === 'push') go.current.push(u.url); else go.current.replace(u.url); },
      },
      /* something was changed: fetch the page again, as it now stands, without leaving the place on the page */
      refresh: () => new Promise<void>(done => { clearTimeout(t); t = window.setTimeout(() => { go.current.refresh(); load.current(); done(); }, 250); }),
    });
  }, []);
  return <style>{LOOK}</style>;
}
