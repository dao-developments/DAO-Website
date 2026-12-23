/* publications: markup generated from the prototype (reference/index.html, data-v="publications") by scripts/proto-jsx.mjs,
   then finished by hand where the prototype filled lists from JavaScript. */
import { tx } from '@/lib/cms';
import type { Locale } from '@/lib/i18n';

export default function PublicationsMarkup({ l, body }: { l: Locale; body: string }) {
  const ar = l === 'ar';
  return (
    <>

<section className="in-hero"><div className="wb-lbl" dangerouslySetInnerHTML={{ __html: tx("Insights · Publications", "رؤى · المنشورات", l) }} /><h1 className="so-h1" dangerouslySetInnerHTML={{ __html: tx("<em>Publications</em>", "<em>المنشورات</em>", l) }} /><p className="ex-k" dangerouslySetInnerHTML={{ __html: tx("Dar Al Omran - Rasem Badran", "دار العمران - راسم بدران", l) }} /></section>
<div id="inP" dangerouslySetInnerHTML={{ __html: body }} />

    </>
  );
}
