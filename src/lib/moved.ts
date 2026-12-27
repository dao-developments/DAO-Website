/* A page whose address was changed in the editor: the old address forwards to the new one for good (308), so links and Google
   follow it. The editor writes each old address down when the change is published ("Old addresses that forward here"). */
import { notFound, permanentRedirect } from 'next/navigation';
import { cms } from './cms';

/** for an address that has no page: forward it if it moved, else "not found". dir is work, post or careers */
export function movedOr404(locale: string, dir: string, slug: string): never {
  const to = cms().moved[`${dir}/${slug}`];
  if (to && (locale === 'en' || locale === 'ar')) permanentRedirect(`/${locale}/${to}`);
  notFound();
}
