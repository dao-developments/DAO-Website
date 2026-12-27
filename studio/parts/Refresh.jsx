/* Tells the website when something was published, changed back or deleted, by anyone. The site asks Sanity itself what changed,
   so this needs no secret; its pages are made again on their next visit, without a new build. */
import { useEffect } from 'react';
import { useClient } from 'sanity';
import { API, SITE, TYPES } from '../preview.js';

/* Sanity's own buttons that an editor of this website does not need (the list beside the page does the same in plain words) */
const HIDE = '[data-testid="new-document-button"],[data-testid="button-resources-menu"],[data-ui="ReleasesNav"],[data-testid="document-perspective-list"]{display:none!important}';

export function Refresh(props) {
  const client = useClient(API);
  useEffect(() => {
    let t; const tell = () => fetch(`${SITE}/api/revalidate`, { method: 'POST', mode: 'no-cors' }).catch(() => {});
    const sub = client.listen('*[_type in $t && !(_id in path("drafts.**"))]', { t: TYPES }, { includeResult: false, visibility: 'query' }).subscribe({ next: e => { if (e.type === 'mutation') { clearTimeout(t); t = setTimeout(tell, 1200); } }, error: () => {} });
    return () => { clearTimeout(t); sub.unsubscribe(); };
  }, [client]);
  return <><style>{HIDE}</style>{props.renderDefault(props)}</>;
}
