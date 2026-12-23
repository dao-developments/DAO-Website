/* journal: markup generated from the prototype (reference/index.html, data-v="journal") by scripts/proto-jsx.mjs,
   then finished by hand where the prototype filled lists from JavaScript. */
import { tx } from '@/lib/cms';
import type { Locale } from '@/lib/i18n';

export default function JournalMarkup({ l, meta, body }: { l: Locale; meta: string; body: string }) {
  const ar = l === 'ar';
  return (
    <>

<section className="in-hero"><div><div className="wb-lbl" dangerouslySetInnerHTML={{ __html: tx("Insights · News", "رؤى · الأخبار", l) }} /><h1 className="so-h1" dangerouslySetInnerHTML={{ __html: tx("Latest <em>News</em>", "اخر <em>الأخبار</em>", l) }} /><p className="ex-k" dangerouslySetInnerHTML={{ __html: tx("Dar Al Omran - Rasem Badran", "دار العمران - راسم بدران", l) }} /><div className="in-meta" id="inNM" dangerouslySetInnerHTML={{ __html: meta }} /></div></section>
<div id="inN" dangerouslySetInnerHTML={{ __html: body }} />

    </>
  );
}
