/* blogs: markup generated from the prototype (reference/index.html, data-v="blogs") by scripts/proto-jsx.mjs,
   then finished by hand where the prototype filled lists from JavaScript. */
import { tx } from '@/lib/cms';
import type { Locale } from '@/lib/i18n';

export default function BlogsMarkup({ l, meta, body }: { l: Locale; meta: string; body: string }) {
  const ar = l === 'ar';
  return (
    <>

<section className="in-hero"><div className="wb-lbl" dangerouslySetInnerHTML={{ __html: tx("Insights · Blogs", "رؤى · المدونات", l) }} /><h1 className="so-h1" dangerouslySetInnerHTML={{ __html: tx("<em>Blogs</em>", "<em>المدونات</em>", l) }} /><p className="ex-k" dangerouslySetInnerHTML={{ __html: tx("Dar Al Omran - Rasem Badran", "دار العمران - راسم بدران", l) }} /><div className="in-meta" id="inBM" dangerouslySetInnerHTML={{ __html: meta }} /></section>
<div id="inB" dangerouslySetInnerHTML={{ __html: body }} />

    </>
  );
}
