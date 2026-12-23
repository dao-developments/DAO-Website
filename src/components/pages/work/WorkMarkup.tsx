/* projects: markup generated from the prototype (reference/index.html, data-v="projects") by scripts/proto-jsx.mjs,
   then finished by hand where the prototype filled lists from JavaScript. */
import { tx } from '@/lib/cms';
import type { Locale } from '@/lib/i18n';
import { slidesHTML, catsHTML, chipsHTML, listHTML, type WorkData } from '@/lib/workList';

export default function WorkMarkup({ l, d }: { l: Locale; d: WorkData }) {
  const ar = l === 'ar';
  const first = listHTML(d, 'all', 'g', '');
  return (
    <>

<section className={d.film[0]?.sky ? "wk-h" : "wk-h wk-bt"} data-navw><div className="wk-sl" id="wkSl" dangerouslySetInnerHTML={{ __html: slidesHTML(d) }} /><div className="wk-sh"></div><div className="wk-tx"><h1 dangerouslySetInnerHTML={{ __html: tx("<span class=\"ln\"><span>Our</span></span><span class=\"ln\"><span><em>work</em></span></span>", "<span class=\"ln\"><span><em>أعمالنا</em></span></span>", l) }} /><p dangerouslySetInnerHTML={{ __html: tx("Dar Al Omran’s portfolio spans <b>1,500</b> projects across <b>13</b> sectors and more than <b>20</b> countries. Explore selected work, from mosques and museums to hospitals and urban districts.", "تمتد أعمال دار العمران عبر <b>1,500</b> مشروع في <b>13</b> قطاعًا وأكثر من <b>20</b> دولة. استكشف أعمالًا مختارة، من المساجد والمتاحف إلى المستشفيات والأحياء الحضرية.", l) }} /></div><div className="wk-now"><span className="lbl l" dangerouslySetInnerHTML={{ __html: tx("Now showing", "المعروض الآن", l) }} /><b id="wkNow">{d.film[0]?.N}</b></div><div className="wk-dn"><span dangerouslySetInnerHTML={{ __html: tx("Explore", "استكشف", l) }} /><i></i></div></section>
<section className="wk-cats" id="wkCats" dangerouslySetInnerHTML={{ __html: catsHTML(d) }} />
<section className="wk-x" id="wkX"><div className="wkx-bar" id="wkBar"><div className="wk-chips" id="wkChips" dangerouslySetInnerHTML={{ __html: chipsHTML(d) }} /><div className="wk-tools"><label className="wk-q"><input id="wkQ" type="search" placeholder={tx("Search projects", "ابحث في المشاريع", l)} aria-label={tx("Search projects", "Search projects", l)} /></label><div className="seg" id="wkV"><button className="on" data-v="g" dangerouslySetInnerHTML={{ __html: tx("Gallery", "معرض", l) }} /><button data-v="i" dangerouslySetInnerHTML={{ __html: tx("Index", "فهرس", l) }} /><i></i></div></div></div><div className="wk-head" id="wkHead"><h2 id="wkT" dangerouslySetInnerHTML={{ __html: first.title }} /><span id="wkC">{first.count}</span></div><div id="wkOut" dangerouslySetInnerHTML={{ __html: first.out }} /></section>
<div id="hfl2"><img alt="" /></div>

    </>
  );
}
