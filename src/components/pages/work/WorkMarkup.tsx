/* projects: markup generated from the prototype (reference/index.html, data-v="projects") by scripts/proto-jsx.mjs,
   then finished by hand where the prototype filled lists from JavaScript. */
import type { Locale } from '@/lib/i18n';
import { slidesHTML, catsHTML, chipsHTML, listHTML, hq, type WorkData } from '@/lib/workList';

export default function WorkMarkup({ l, d }: { l: Locale; d: WorkData }) {
  const ar = l === 'ar';
  const first = listHTML(d, 'all', 'g', '');
  return (
    <>

<section className="wk-h" data-navw><div className="wk-sl" id="wkSl" dangerouslySetInnerHTML={{ __html: slidesHTML(d) }} /><div className="wk-sh"></div><div className="wk-tx"><div className="lbl l" dangerouslySetInnerHTML={{ __html: ar ? "المشاريع" : "Work" }} /><h1 dangerouslySetInnerHTML={{ __html: ar ? "<span class=\"ln\"><span><em>أعمالنا.</em></span></span>" : "<span class=\"ln\"><span>Our</span></span><span class=\"ln\"><span><em>work.</em></span></span>" }} /><p dangerouslySetInnerHTML={{ __html: ar ? "تمتد أعمال دار العمران عبر <b>1,500</b> مشروع في <b>13</b> قطاعًا وأكثر من <b>20</b> دولة. استكشف أعمالًا مختارة، من المساجد والمتاحف إلى المستشفيات والأحياء الحضرية." : "Dar Al Omran’s portfolio spans <b>1,500</b> projects across <b>13</b> sectors and more than <b>20</b> countries. Explore selected work, from mosques and museums to hospitals and urban districts." }} /></div><div className="wk-now"><span className="lbl l" dangerouslySetInnerHTML={{ __html: ar ? "المعروض الآن" : "Now showing" }} /><b id="wkNow">{hq(d)[0]?.N}</b></div><div className="wk-dn"><span dangerouslySetInnerHTML={{ __html: ar ? "استكشف" : "Explore" }} /><i></i></div></section>
<section className="wk-cats" id="wkCats" dangerouslySetInnerHTML={{ __html: catsHTML(d) }} />
<section className="wk-x" id="wkX"><div className="wkx-bar" id="wkBar"><div className="wk-chips" id="wkChips" dangerouslySetInnerHTML={{ __html: chipsHTML(d) }} /><div className="wk-tools"><label className="wk-q"><input id="wkQ" type="search" placeholder={ar ? "ابحث في المشاريع" : "Search projects"} aria-label="Search projects" /></label><div className="seg" id="wkV"><button className="on" data-v="g" dangerouslySetInnerHTML={{ __html: ar ? "معرض" : "Gallery" }} /><button data-v="i" dangerouslySetInnerHTML={{ __html: ar ? "فهرس" : "Index" }} /><i></i></div></div></div><div className="wk-head" id="wkHead"><h2 id="wkT" dangerouslySetInnerHTML={{ __html: first.title }} /><span id="wkC">{first.count}</span></div><div id="wkOut" dangerouslySetInnerHTML={{ __html: first.out }} /></section>
<div id="hfl2"><img alt="" /></div>

    </>
  );
}
