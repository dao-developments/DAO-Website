/* careers: markup generated from the prototype (reference/index.html, data-v="careers") by scripts/proto-jsx.mjs,
   then finished by hand where the prototype filled lists from JavaScript. */
import type { Locale } from '@/lib/i18n';

export default function CareersMarkup({ l, meta, body }: { l: Locale; meta: string; body: string }) {
  const ar = l === 'ar';
  return (
    <>

<section className="in-hero"><div className="wb-lbl" dangerouslySetInnerHTML={{ __html: ar ? "الوظائف" : "Careers" }} /><h1 className="so-h1" dangerouslySetInnerHTML={{ __html: ar ? "فرص <em>العمل</em>" : "Job <em>Listings</em>" }} /><p className="ex-k" dangerouslySetInnerHTML={{ __html: ar ? "دار العمران - راسم بدران" : "Dar Al Omran - Rasem Badran" }} /><div className="in-meta" id="jbM" dangerouslySetInnerHTML={{ __html: meta }} /></section>
<div id="jbW" dangerouslySetInnerHTML={{ __html: body }} />

    </>
  );
}
