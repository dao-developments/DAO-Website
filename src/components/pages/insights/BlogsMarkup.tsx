/* blogs: markup generated from the prototype (reference/index.html, data-v="blogs") by scripts/proto-jsx.mjs,
   then finished by hand where the prototype filled lists from JavaScript. */
import type { Locale } from '@/lib/i18n';

export default function BlogsMarkup({ l, meta, body }: { l: Locale; meta: string; body: string }) {
  const ar = l === 'ar';
  return (
    <>

<section className="in-hero"><div className="wb-lbl" dangerouslySetInnerHTML={{ __html: ar ? "رؤى · المدونات" : "Insights · Blogs" }} /><h1 className="so-h1" dangerouslySetInnerHTML={{ __html: ar ? "<em>المدونات</em>" : "<em>Blogs</em>" }} /><p className="ex-k" dangerouslySetInnerHTML={{ __html: ar ? "دار العمران - راسم بدران" : "Dar Al Omran - Rasem Badran" }} /><div className="in-meta" id="inBM" dangerouslySetInnerHTML={{ __html: meta }} /></section>
<div id="inB" dangerouslySetInnerHTML={{ __html: body }} />

    </>
  );
}
