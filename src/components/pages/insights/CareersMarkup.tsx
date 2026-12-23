/* careers: markup generated from the prototype (reference/index.html, data-v="careers") by scripts/proto-jsx.mjs,
   then finished by hand where the prototype filled lists from JavaScript. */
import { pic, tx } from '@/lib/cms';
import type { Locale } from '@/lib/i18n';

export default function CareersMarkup({ l, meta, body }: { l: Locale; meta: string; body: string }) {
  const ar = l === 'ar';
  return (
    <>

<section className="in-hero ct-h"><div><div className="wb-lbl" dangerouslySetInnerHTML={{ __html: tx("Careers", "الوظائف", l) }} /><h1 className="so-h1" dangerouslySetInnerHTML={{ __html: tx("Job <em>Listings</em>", "فرص <em>العمل</em>", l) }} /><p className="ex-k" dangerouslySetInnerHTML={{ __html: tx("Dar Al Omran - Rasem Badran", "دار العمران - راسم بدران", l) }} /><div className="in-meta" id="jbM" dangerouslySetInnerHTML={{ __html: meta }} /></div><figure className="ct-sk" aria-label={tx("Sketch of a drafting desk in the DAO studio", "رسم تخطيطي لطاولة رسم في مرسم دار العمران", l)}><div className="sk" data-src={pic('/img/sk/careers-studio.svg').replace(/^\//, '')}></div><figcaption dangerouslySetInnerHTML={{ __html: tx("The DAO studio · Sketch", "مرسم دار العمران · رسم تخطيطي", l) }} /></figure></section>
<div id="jbW" dangerouslySetInnerHTML={{ __html: body }} />

    </>
  );
}
