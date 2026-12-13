/* journal: markup generated from the prototype (reference/index.html, data-v="journal") by scripts/proto-jsx.mjs,
   then finished by hand where the prototype filled lists from JavaScript. */
import type { Locale } from '@/lib/i18n';

export default function JournalMarkup({ l, meta, body }: { l: Locale; meta: string; body: string }) {
  const ar = l === 'ar';
  return (
    <>

<section className="in-hero"><div><div className="wb-lbl" dangerouslySetInnerHTML={{ __html: ar ? "رؤى · الأخبار" : "Insights · News" }} /><h1 className="so-h1" dangerouslySetInnerHTML={{ __html: ar ? "اخر <em>الأخبار</em>" : "Latest <em>News</em>" }} /><p className="ex-k" dangerouslySetInnerHTML={{ __html: ar ? "دار العمران - راسم بدران" : "Dar Al Omran - Rasem Badran" }} /><div className="in-meta" id="inNM" dangerouslySetInnerHTML={{ __html: meta }} /></div></section>
<div id="inN" dangerouslySetInnerHTML={{ __html: body }} />

    </>
  );
}
