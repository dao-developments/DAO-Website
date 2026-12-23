/* contact: markup generated from the prototype (reference/index.html, data-v="contact") by scripts/proto-jsx.mjs,
   then finished by hand where the prototype filled lists from JavaScript. */
import { pic, tx } from '@/lib/cms';
import type { Locale } from '@/lib/i18n';

export default function ContactMarkup({ l, soc, offices, options }: { l: Locale; soc: string; offices: string; options: string }) {
  const ar = l === 'ar';
  return (
    <>

<section className="in-hero ct-h"><div><div className="wb-lbl" dangerouslySetInnerHTML={{ __html: tx("Contact", "تواصل معنا", l) }} /><h1 className="so-h1" dangerouslySetInnerHTML={{ __html: tx("Our <em>Offices</em>", "<em>مكاتبنا</em>", l) }} /><p className="so-intro" dangerouslySetInnerHTML={{ __html: tx("Dar Al Omran – Rasem Badran has three main offices located in Riyadh, Amman, and Baghdad – reach out to any of our regional offices for expert guidance.", "تمتلك دار العمران – راسم بدران ثلاثة مكاتب رئيسية متواجدة في الرياض، عمان، وبغداد. للحصول على المساعدة بالامكان التواصل مع أي من مكاتبنا الإقليمية.", l) }} /><div className="ct-soc"><span dangerouslySetInnerHTML={{ __html: tx("Follow Us", "تابعنا:", l) }} /><div id="ctSoc" dangerouslySetInnerHTML={{ __html: soc }} /></div></div><figure className="ct-sk" aria-label={tx("Sketch of Kattan Plaza, the Riyadh office", "Sketch of Kattan Plaza, the Riyadh office", l)}><div className="sk" data-src={pic('/img/sk/kattan.svg').replace(/^\//, '')}></div><figcaption dangerouslySetInnerHTML={{ __html: tx("Riyadh office, Kattan Plaza · Sketch", "مكتب الرياض، كتان بلازا · رسم تخطيطي", l) }} /></figure></section>
<section className="ct-of" id="ctOf" dangerouslySetInnerHTML={{ __html: offices }} />
<section className="ct-f"><div className="ct-fi"><div className="wb-lbl" dangerouslySetInnerHTML={{ __html: tx("Get in Touch", "تواصل معنا", l) }} /><h2 dangerouslySetInnerHTML={{ __html: tx("Get in <em>Touch</em>", "تواصل <em>معنا</em>", l) }} /><p dangerouslySetInnerHTML={{ __html: tx("Interested in joining our talented team? Visit our", "هل أنت مهتم بالانضمام إلى فريقنا الموهوب؟ تفضل بزيارة", l) + " <a href=\"/" + l + "/careers\">" + tx("Careers page", "صفحة الوظائف", l) + "</a>" + (ar ? " " + tx("لدينا.", "لدينا.", l) : ".") }} /></div><form id="ctForm" className="fm" noValidate><label className="fl"><span dangerouslySetInnerHTML={{ __html: tx("Name", "الاسم", l) }} /><input name="name" required autoComplete="name" /></label><label className="fl"><span dangerouslySetInnerHTML={{ __html: tx("Email Address", "البريد الإلكتروني", l) }} /><input name="email" type="email" required autoComplete="email" /></label><label className="fl"><span dangerouslySetInnerHTML={{ __html: tx("Phone", "الهاتف", l) }} /><input name="phone" type="tel" autoComplete="tel" /></label><label className="fl"><span dangerouslySetInnerHTML={{ __html: tx("Office", "المكتب", l) }} /><select name="office" id="ctOff" dangerouslySetInnerHTML={{ __html: options }} /></label><label className="fl w"><span dangerouslySetInnerHTML={{ __html: tx("Message", "الرسالة", l) }} /><textarea name="msg" rows={5} required></textarea></label><div className="fa"><button className="btn" type="submit"><span dangerouslySetInnerHTML={{ __html: tx("Send", "ارسال", l) }} /><i></i></button><p className="fn" id="ctNote"></p></div></form></section>

    </>
  );
}
