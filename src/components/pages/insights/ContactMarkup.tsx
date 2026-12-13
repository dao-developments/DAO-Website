/* contact: markup generated from the prototype (reference/index.html, data-v="contact") by scripts/proto-jsx.mjs,
   then finished by hand where the prototype filled lists from JavaScript. */
import type { Locale } from '@/lib/i18n';

export default function ContactMarkup({ l, soc, offices, options }: { l: Locale; soc: string; offices: string; options: string }) {
  const ar = l === 'ar';
  return (
    <>

<section className="in-hero ct-h"><div><div className="wb-lbl" dangerouslySetInnerHTML={{ __html: ar ? "تواصل معنا" : "Contact" }} /><h1 className="so-h1" dangerouslySetInnerHTML={{ __html: ar ? "<em>مكاتبنا</em>" : "Our <em>Offices</em>" }} /><p className="so-intro" dangerouslySetInnerHTML={{ __html: ar ? "تمتلك دار العمران – راسم بدران اربعة مكاتب رئيسية متواجدة في الرياض، عمان، وبغداد. للحصول على المساعدة بالامكان التواصل مع أي من مكاتبنا الإقليمية." : "Dar Al Omran – Rasem Badran comprises four main offices located in Riyadh, Amman, and Baghdad – reach out to any of our regional offices for expert guidance." }} /><div className="ct-soc"><span dangerouslySetInnerHTML={{ __html: ar ? "تابعنا:" : "Follow Us" }} /><div id="ctSoc" dangerouslySetInnerHTML={{ __html: soc }} /></div></div><figure className="ct-sk" aria-label="Sketch of Kattan Plaza, the Riyadh office"><div className="sk" data-src="img/sk/kattan.svg"></div><figcaption dangerouslySetInnerHTML={{ __html: ar ? "مكتب الرياض، كتان بلازا · رسم تخطيطي" : "Riyadh office, Kattan Plaza · Sketch" }} /></figure></section>
<section className="ct-of" id="ctOf" dangerouslySetInnerHTML={{ __html: offices }} />
<section className="ct-f"><div className="ct-fi"><div className="wb-lbl" dangerouslySetInnerHTML={{ __html: ar ? "تواصل معنا" : "Get in Touch" }} /><h2 dangerouslySetInnerHTML={{ __html: ar ? "تواصل <em>معنا</em>" : "Get in <em>Touch</em>" }} /><p dangerouslySetInnerHTML={{ __html: ar ? "هل أنت مهتم بالانضمام إلى فريقنا الموهوب؟ تفضل بزيارة <a href=\"/" + l + "/careers\">صفحة الوظائف</a> لدينا." : "Interested in joining our talented team? Visit our <a href=\"/" + l + "/careers\">Careers page</a>." }} /></div><form id="ctForm" className="fm" noValidate><label className="fl"><span dangerouslySetInnerHTML={{ __html: ar ? "الاسم" : "Name" }} /><input name="name" required autoComplete="name" /></label><label className="fl"><span dangerouslySetInnerHTML={{ __html: ar ? "البريد الإلكتروني" : "Email Address" }} /><input name="email" type="email" required autoComplete="email" /></label><label className="fl"><span dangerouslySetInnerHTML={{ __html: ar ? "الهاتف" : "Phone" }} /><input name="phone" type="tel" autoComplete="tel" /></label><label className="fl"><span dangerouslySetInnerHTML={{ __html: ar ? "المكتب" : "Office" }} /><select name="office" id="ctOff" dangerouslySetInnerHTML={{ __html: options }} /></label><label className="fl w"><span dangerouslySetInnerHTML={{ __html: ar ? "الرسالة" : "Message" }} /><textarea name="msg" rows={5} required></textarea></label><div className="fa"><button className="btn" type="submit"><span dangerouslySetInnerHTML={{ __html: ar ? "ارسال" : "Send" }} /><i></i></button><p className="fn" id="ctNote"></p></div></form></section>

    </>
  );
}
