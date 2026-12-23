/* expertise: markup generated from the prototype (reference/index.html, data-v="expertise") by scripts/proto-jsx.mjs,
   then finished by hand where the prototype filled lists from JavaScript. */
import type { Locale } from '@/lib/i18n';
import data from '../../../../content/prototype-data.json';
import { cms, pic, tx } from '@/lib/cms';
import Chevron from '@/components/ui/Chevron';

type Svc = [string, string, string];
const SVC = data.SVC as unknown as Record<'en' | 'ar', Svc[]>;
/* the hover scenes: an Arabic file only where the scene has words of its own (scripts/make-service-scenes.mjs) */
const SCN = data.SCN as unknown as Record<'en' | 'ar', Record<string, { svg: string }>>;
/* letters of a title, each free to rise; Arabic words stay whole (the prototype's split, done on the server) */
const Chars = ({ text, ar }: { text: string; ar: boolean }) => <>{text.split(' ').map((w, i) => <span key={i}>{i > 0 && ' '}<span style={{ display: 'inline-block', whiteSpace: 'nowrap' }}>{(ar ? [w] : [...w]).map((c, k) => <span key={k} className="ch">{c}</span>)}</span></span>)}</>;

export default function ExpertiseMarkup({ l }: { l: Locale }) {
  const ar = l === 'ar', services = cms().services;
  /* the full text of each service (client, 20 Dec), read in the panel that a press on the service opens */
  const TEXT = services.text as Record<string, Record<'en' | 'ar', string>>;
  return (
    <>

<section className="ex-hero"><div className="ex-top"><div><div className="wb-lbl" dangerouslySetInnerHTML={{ __html: tx("About · Expertise", "عن الشركة · خبراتنا", l) }} /><h1 className="ex-h1">{ar ? <em><Chars text={tx("خدماتنا", "خدماتنا", l)} ar /></em> : <><Chars text={tx("Our", "Our", l)} ar={false} /> <em><Chars text={tx("Services", "Services", l)} ar={false} /></em></>}</h1><p className="ex-k" dangerouslySetInnerHTML={{ __html: tx("Dar Al Omran - Rasem Badran", "دار العمران - راسم بدران", l) }} /></div><div className="ex-say"><p className="ex-intro">{services.intro[l]}</p><p className="ex-tag" dangerouslySetInnerHTML={{ __html: services.tagline[l] }} /></div></div><div className="ex-band" id="exBand">{SVC[l].map(x => <img key={x[1]} src={pic(`/img/sk/ic/${x[1]}.svg`)} alt="" width={132} height={112} />)}</div></section>
<section className="ex-list"><p className="ex-hint" data-touch={tx("Swipe through the services, tap to read more", "اسحب لتصفّح الخدمات، واضغط لقراءة المزيد", l)} dangerouslySetInnerHTML={{ __html: tx("Hover a service to see it built, press to read more", "مرّر المؤشر على خدمة لترى كيف تُبنى، واضغط لقراءة المزيد", l) }} /><div className="ex-grid" id="exGrid">{SVC[l].map((x, i) => (
  <div key={x[1]} className="ex-t" role="button" aria-haspopup="dialog" tabIndex={0} data-k={x[1]}>
    <span className="no">{String(i + 1).padStart(2, '0')}</span>
    <span className="exic"><span className="exsk" data-src={pic(`/img/sk/ic/${x[1]}.svg`)} aria-hidden="true" /><span className="exsc" data-src={pic(`/img/sk/sc/${x[1]}${ar && SCN.ar[x[1]].svg !== SCN.en[x[1]].svg ? '-ar' : ''}.svg`)} aria-hidden="true" /></span>
    <div className="exb"><h3 dangerouslySetInnerHTML={{ __html: tx(SVC.en[i][0], SVC.ar[i][0], l) }} /><p className="exd" dangerouslySetInnerHTML={{ __html: tx(SVC.en[i][2], SVC.ar[i][2], l) }} /><span className="exm">{tx("Read more", "اقرأ المزيد", l)} <Chevron /></span></div>
  </div>))}</div></section>

{/* the service panel: opens from the side when a service is pressed (ExpertiseMotion). The texts are in the page from the start. */}
<div className="sv" aria-hidden="true">
  <div className="sv-veil" />
  <div className="sv-p" role="dialog" aria-modal="true" aria-label={tx("Service", "الخدمة", l)}>
    <div className="sv-bar"><span className="sv-ix"><b>01</b> / {SVC[l].length}</span><button type="button" className="sv-x">{tx("Close", "إغلاق", l)}<i aria-hidden="true" /></button></div>
    <div className="sv-st" aria-hidden="true" />
    <div className="sv-tx" data-lenis-prevent>{SVC[l].map((x, i) => <article key={x[1]} data-k={x[1]}><h2 dangerouslySetInnerHTML={{ __html: tx(SVC.en[i][0], SVC.ar[i][0], l) }} /><p>{TEXT[x[1]][l]}</p></article>)}</div>
    <div className="sv-nav"><button type="button" className="sv-prev" aria-label={tx("Previous service", "الخدمة السابقة", l)}><Chevron dir="back" /></button><button type="button" className="sv-next"><small>{tx("Next service", "الخدمة التالية", l)}</small><span className="sv-nn" /><Chevron /></button></div>
  </div>
  <div className="sv-fly" aria-hidden="true" />
</div>

    </>
  );
}
