/* publications: markup generated from the prototype (reference/index.html, data-v="publications") by scripts/proto-jsx.mjs,
   then finished by hand where the prototype filled lists from JavaScript. */
import type { Locale } from '@/lib/i18n';

export default function PublicationsMarkup({ l, body }: { l: Locale; body: string }) {
  const ar = l === 'ar';
  return (
    <>

<section className="in-hero"><div className="wb-lbl" dangerouslySetInnerHTML={{ __html: ar ? "رؤى · المنشورات" : "Insights · Publications" }} /><h1 className="so-h1" dangerouslySetInnerHTML={{ __html: ar ? "<em>المنشورات</em>" : "<em>Publications</em>" }} /><p className="ex-k" dangerouslySetInnerHTML={{ __html: ar ? "دار العمران - راسم بدران" : "Dar Al Omran - Rasem Badran" }} /></section>
<div id="inP" dangerouslySetInnerHTML={{ __html: body }} />

    </>
  );
}
