/* people: markup generated from the prototype (reference/index.html, data-v="people") by scripts/proto-jsx.mjs,
   then finished by hand where the prototype filled lists from JavaScript. */
import type { Locale } from '@/lib/i18n';
import data from '../../../../content/prototype-data.json';
import Chars from '../Chars';

export type Person = { n: string; t: string; s: string; sl: string; g: string; img: string; ph: boolean };
export const PEOPLE = data.PEOPLE as unknown as Record<'en' | 'ar', Person[]>;

export default function PeopleMarkup({ l }: { l: Locale }) {
  const ar = l === 'ar';
  const P = PEOPLE[l];
  /* founders, then the Riyadh team, then Amman: open labels inside one continuous wall (the studio and team filters
     are hidden in the prototype, so the wall always shows everyone) */
  const card = (i: number) => { const p = P[i]; return <button key={i} className="pk" data-i={i}><span className="im"><img src={'/' + p.img} alt={p.n} loading="lazy" /></span><b>{p.n}</b><small>{p.t}</small><span className="s">{p.sl}</span></button>; };
  const all = P.map((_, i) => i), fo = all.filter(i => P[i].g === 'F'), rest = all.filter(i => P[i].g !== 'F');
  const city = (en: string, a: string, list: number[]) => list.length > 0 && <><div className="pw-city"><span>{ar ? a : en}</span><small>{ar ? `${list.length} شخصًا` : `${list.length} people`}</small></div><div className="pw">{list.map(card)}</div></>;
  const h = (p: string) => `/${l}${p ? '/' + p : ''}`;
  return (
    <>

<section className="pe-hero"><div><div className="wb-lbl" dangerouslySetInnerHTML={{ __html: ar ? "عن الشركة · فريقنا" : "About · People" }} /><h1 className="pe-h1">{ar ? <>فريق <em><Chars text="دار العمران-بدران" ar whole /></em></> : <><Chars text="People of" /> <em><Chars text="DAO-Badran" /></em></>}</h1><p className="ex-k" dangerouslySetInnerHTML={{ __html: ar ? "دار العمران - راسم بدران" : "Dar Al Omran - Rasem Badran" }} /><p className="so-intro" dangerouslySetInnerHTML={{ __html: ar ? "دار العمران – راسم بدران هي مجموعة من المفكرين والمبدعين ورواة القصص الثقافية المتحمسين الذين يشكلون مساحات ذات معنى. هنا، لا نبني مشاريع فحسب، بل نرسم إرثًا ونثري حياة الناس." : "Dar Al Omran – Rasem Badran is a collective of passionate thinkers, innovators, and cultural storytellers shaping meaningful spaces. Here, we are not just building projects; we are shaping legacies and enriching lives." }} /><a className="pe-join" href={h("careers")} dangerouslySetInnerHTML={{ __html: ar ? "اكتشف كيف يمكنك أن تصبح جزءًا من قصتنا <i></i>" : "Explore how you can become part of our story <i></i>" }} /></div><figure className="pe-mos"><div className="g" id="peMos"></div><figcaption dangerouslySetInnerHTML={{ __html: ar ? "<b id=\"ppTot\">" + P.length + "</b> شخصًا · الرياض · عمّان" : "<b id=\"ppTot\">" + P.length + "</b> people · Riyadh · Amman" }} /></figure></section>
<section className="pp"><div className="pp-bar"><div className="seg" id="ppSeg"><button className="on" data-s="all">All studios</button><button data-s="Riyadh">Riyadh</button><button data-s="Amman">Amman</button><i></i></div><div className="chips" id="ppChips"></div><span className="pp-n" id="ppN">{ar ? `${P.length} شخصًا` : `${P.length} people`}</span></div><div id="ppWall">{fo.length > 0 && <><div className="pw-city"><span>{ar ? 'المؤسسون' : 'Founders'}</span></div><div className="pw f">{fo.map(card)}</div></>}{city('Riyadh', 'الرياض', rest.filter(i => P[i].s === 'Riyadh'))}{city('Amman', 'عمّان', rest.filter(i => P[i].s === 'Amman'))}</div></section>
<div className="pv-ov" id="pvOv" aria-hidden="true"><div className="pv-im"><img id="pvImg" alt="" /></div><div className="pv-tx"><span className="lbl l" id="pvGrp" data-grp={JSON.stringify(ar ? { F: 'المؤسسون', L: 'الشركاء والمدراء', H: 'رؤساء الأقسام', T: 'الفريق' } : { F: 'Founders', L: 'Partners & Directors', H: 'Heads of Department', T: 'Team' })}></span><h2 id="pvNm"></h2><p id="pvTt"></p><span className="pv-st" id="pvSt"></span><div className="pv-nav"><button id="pvPrev" aria-label="Previous"><i className="chv l"></i></button><span id="pvIdx"></span><button id="pvNext" aria-label="Next"><i className="chv"></i></button></div></div><button className="pv-x" id="pvX" aria-label="Close" dangerouslySetInnerHTML={{ __html: ar ? "إغلاق <span>×</span>" : "Close <span>×</span>" }} /></div>

    </>
  );
}
