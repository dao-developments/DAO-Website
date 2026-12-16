/* careers: markup generated from the prototype (reference/index.html, data-v="careers") by scripts/proto-jsx.mjs,
   then finished by hand where the prototype filled lists from JavaScript. */
import type { Locale } from '@/lib/i18n';

export default function CareersMarkup({ l, meta, body }: { l: Locale; meta: string; body: string }) {
  const ar = l === 'ar';
  return (
    <>

<section className="in-hero ct-h"><div><div className="wb-lbl" dangerouslySetInnerHTML={{ __html: ar ? "الوظائف" : "Careers" }} /><h1 className="so-h1" dangerouslySetInnerHTML={{ __html: ar ? "فرص <em>العمل</em>" : "Job <em>Listings</em>" }} /><p className="ex-k" dangerouslySetInnerHTML={{ __html: ar ? "دار العمران - راسم بدران" : "Dar Al Omran - Rasem Badran" }} /><div className="in-meta" id="jbM" dangerouslySetInnerHTML={{ __html: meta }} /></div><figure className="ct-sk" aria-label={ar ? "رسم تخطيطي لطاولة رسم في مرسم دار العمران" : "Sketch of a drafting desk in the DAO studio"}><div className="sk" data-src="img/sk/careers-studio.svg"></div><figcaption dangerouslySetInnerHTML={{ __html: ar ? "مرسم دار العمران · رسم تخطيطي" : "The DAO studio · Sketch" }} /></figure></section>
<div id="jbW" dangerouslySetInnerHTML={{ __html: body }} />

    </>
  );
}
