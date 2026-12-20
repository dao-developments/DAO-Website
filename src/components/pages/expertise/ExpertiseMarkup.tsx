/* expertise: markup generated from the prototype (reference/index.html, data-v="expertise") by scripts/proto-jsx.mjs,
   then finished by hand where the prototype filled lists from JavaScript. */
import type { Locale } from '@/lib/i18n';
import data from '../../../../content/prototype-data.json';

type Svc = [string, string, string];
const SVC = data.SVC as unknown as Record<'en' | 'ar', Svc[]>;
/* the hover scenes: an Arabic file only where the scene has words of its own (scripts/make-service-scenes.mjs) */
const SCN = data.SCN as unknown as Record<'en' | 'ar', Record<string, { svg: string }>>;
/* letters of a title, each free to rise; Arabic words stay whole (the prototype's split, done on the server) */
const Chars = ({ text, ar }: { text: string; ar: boolean }) => <>{text.split(' ').map((w, i) => <span key={i}>{i > 0 && ' '}<span style={{ display: 'inline-block', whiteSpace: 'nowrap' }}>{(ar ? [w] : [...w]).map((c, k) => <span key={k} className="ch">{c}</span>)}</span></span>)}</>;

export default function ExpertiseMarkup({ l }: { l: Locale }) {
  const ar = l === 'ar';
  return (
    <>

<section className="ex-hero"><div className="ex-top"><div><div className="wb-lbl" dangerouslySetInnerHTML={{ __html: ar ? "عن الشركة · خبراتنا" : "About · Expertise" }} /><h1 className="ex-h1">{ar ? <em><Chars text="خدماتنا" ar /></em> : <><Chars text="Our" ar={false} /> <em><Chars text="Services" ar={false} /></em></>}</h1><p className="ex-k" dangerouslySetInnerHTML={{ __html: ar ? "دار العمران - راسم بدران" : "Dar Al Omran - Rasem Badran" }} /></div><p className="ex-intro" dangerouslySetInnerHTML={{ __html: ar ? "<b>التخطيط الحضري، والتصميم المعماري والهندسي، وعمارة المشهد، والتصميم الداخلي.</b> فريق واحد بين الرياض وعمّان، يصمم أماكن متجذرة في هويتها وتبقى للأجيال." : "<b>Urban planning, architecture, engineering, landscape and interior design.</b> One studio across Riyadh and Amman, shaping places rooted in their identity and built to last." }} /></div><div className="ex-band" id="exBand">{SVC[l].map(x => <img key={x[1]} src={`/img/sk/ic/${x[1]}.svg`} alt="" width={132} height={112} />)}</div></section>
<section className="ex-list"><p className="ex-hint" data-touch={ar ? "اسحب لتصفّح الخدمات" : "Swipe through the services"} dangerouslySetInnerHTML={{ __html: ar ? "مرّر المؤشر على خدمة لترى كيف تُبنى" : "Hover a service to see it built" }} /><div className="ex-grid" id="exGrid">{SVC[l].map((x, i) => (
  <div key={x[1]} className="ex-t" tabIndex={0} data-k={x[1]}>
    <span className="no">{String(i + 1).padStart(2, '0')}</span>
    <span className="exic"><span className="exsk" data-src={`img/sk/ic/${x[1]}.svg`} aria-hidden="true" /><span className="exsc" data-src={`img/sk/sc/${x[1]}${ar && SCN.ar[x[1]].svg !== SCN.en[x[1]].svg ? '-ar' : ''}.svg`} aria-hidden="true" /></span>
    <div className="exb"><h3 dangerouslySetInnerHTML={{ __html: x[0] }} /><p className="exd" dangerouslySetInnerHTML={{ __html: x[2] }} /></div>
  </div>))}</div></section>

    </>
  );
}
