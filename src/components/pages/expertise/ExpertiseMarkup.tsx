/* expertise: markup generated from the prototype (reference/index.html, data-v="expertise") by scripts/proto-jsx.mjs,
   then finished by hand where the prototype filled lists from JavaScript. */
import type { Locale } from '@/lib/i18n';
import data from '../../../../content/prototype-data.json';
import services from '../../../../content/services.json';
import Chevron from '@/components/ui/Chevron';

type Svc = [string, string, string];
const SVC = data.SVC as unknown as Record<'en' | 'ar', Svc[]>;
/* the hover scenes: an Arabic file only where the scene has words of its own (scripts/make-service-scenes.mjs) */
const SCN = data.SCN as unknown as Record<'en' | 'ar', Record<string, { svg: string }>>;
/* the full text of each service (client, 20 Dec), read in the panel that a press on the service opens */
const TEXT = services.text as Record<string, Record<'en' | 'ar', string>>;
/* letters of a title, each free to rise; Arabic words stay whole (the prototype's split, done on the server) */
const Chars = ({ text, ar }: { text: string; ar: boolean }) => <>{text.split(' ').map((w, i) => <span key={i}>{i > 0 && ' '}<span style={{ display: 'inline-block', whiteSpace: 'nowrap' }}>{(ar ? [w] : [...w]).map((c, k) => <span key={k} className="ch">{c}</span>)}</span></span>)}</>;

export default function ExpertiseMarkup({ l }: { l: Locale }) {
  const ar = l === 'ar';
  return (
    <>

<section className="ex-hero"><div className="ex-top"><div><div className="wb-lbl" dangerouslySetInnerHTML={{ __html: ar ? "عن الشركة · خبراتنا" : "About · Expertise" }} /><h1 className="ex-h1">{ar ? <em><Chars text="خدماتنا" ar /></em> : <><Chars text="Our" ar={false} /> <em><Chars text="Services" ar={false} /></em></>}</h1><p className="ex-k" dangerouslySetInnerHTML={{ __html: ar ? "دار العمران - راسم بدران" : "Dar Al Omran - Rasem Badran" }} /></div><div className="ex-say"><p className="ex-intro">{services.intro[l]}</p><p className="ex-tag" dangerouslySetInnerHTML={{ __html: services.tagline[l] }} /></div></div><div className="ex-band" id="exBand">{SVC[l].map(x => <img key={x[1]} src={`/img/sk/ic/${x[1]}.svg`} alt="" width={132} height={112} />)}</div></section>
<section className="ex-list"><p className="ex-hint" data-touch={ar ? "اسحب لتصفّح الخدمات، واضغط لقراءة المزيد" : "Swipe through the services, tap to read more"} dangerouslySetInnerHTML={{ __html: ar ? "مرّر المؤشر على خدمة لترى كيف تُبنى، واضغط لقراءة المزيد" : "Hover a service to see it built, press to read more" }} /><div className="ex-grid" id="exGrid">{SVC[l].map((x, i) => (
  <div key={x[1]} className="ex-t" role="button" aria-haspopup="dialog" tabIndex={0} data-k={x[1]}>
    <span className="no">{String(i + 1).padStart(2, '0')}</span>
    <span className="exic"><span className="exsk" data-src={`img/sk/ic/${x[1]}.svg`} aria-hidden="true" /><span className="exsc" data-src={`img/sk/sc/${x[1]}${ar && SCN.ar[x[1]].svg !== SCN.en[x[1]].svg ? '-ar' : ''}.svg`} aria-hidden="true" /></span>
    <div className="exb"><h3 dangerouslySetInnerHTML={{ __html: x[0] }} /><p className="exd" dangerouslySetInnerHTML={{ __html: x[2] }} /><span className="exm">{ar ? "اقرأ المزيد" : "Read more"} <Chevron /></span></div>
  </div>))}</div></section>

{/* the service panel: opens from the side when a service is pressed (ExpertiseMotion). The texts are in the page from the start. */}
<div className="sv" aria-hidden="true">
  <div className="sv-veil" />
  <div className="sv-p" role="dialog" aria-modal="true" aria-label={ar ? "الخدمة" : "Service"}>
    <div className="sv-bar"><span className="sv-ix"><b>01</b> / {SVC[l].length}</span><button type="button" className="sv-x">{ar ? "إغلاق" : "Close"}<i aria-hidden="true" /></button></div>
    <div className="sv-st" aria-hidden="true" />
    <div className="sv-tx" data-lenis-prevent>{SVC[l].map(x => <article key={x[1]} data-k={x[1]}><h2 dangerouslySetInnerHTML={{ __html: x[0] }} /><p>{TEXT[x[1]][l]}</p></article>)}</div>
    <div className="sv-nav"><button type="button" className="sv-prev" aria-label={ar ? "الخدمة السابقة" : "Previous service"}><Chevron dir="back" /></button><button type="button" className="sv-next"><small>{ar ? "الخدمة التالية" : "Next service"}</small><span className="sv-nn" /><Chevron /></button></div>
  </div>
  <div className="sv-fly" aria-hidden="true" />
</div>

    </>
  );
}
