/* Careers, job pages and contact, built as the prototype built them in the browser (reference/app.js
   "CONTACT + CAREERS"). Offices, wording and links from dao-badran.com/contact; jobs, wording and forms from
   dao-badran.com/careers and its job pages (content/careers.json). Forms open the visitor's email app, as the prototype did. */
import { cms, tx } from './cms';
import type { Locale } from './i18n';
import { fdt, DOC } from './insights';

export type Job = { s: string; d: string; t: string; c?: string; city: string; co: string; h: string };
export const jobs = () => (cms().careers as unknown as { jobs: Job[] }).jobs;
export const jobBy = (s: string) => jobs().find(j => j.s === s);

type C = { l: Locale; ar: boolean };
const T = (I: C, en: string, ar: string) => tx(en, ar, I.l);
const one = (I: C, s: string) => tx(s, s, I.l);
const jCity = (I: C, c: string) => T(I, c, ({ Amman: 'عمّان', Riyadh: 'الرياض', Jeddah: 'جدة' } as Record<string, string>)[c] || c);
const jCo = (I: C, c: string) => T(I, c, ({ Jordan: 'الأردن', 'Saudi Arabia': 'المملكة العربية السعودية' } as Record<string, string>)[c] || c);
export const jMail = (j: Job) => (j.city === 'Amman' ? 'dao-amman@dao-badran.com' : 'dao-saudia@daralomran.com.sa');
const yn = (I: C, n: string) => `<div class="rd"><label><input type="radio" name="${n}" value="Yes" required>${T(I, 'Yes', 'نعم')}</label><label><input type="radio" name="${n}" value="No">${T(I, 'No', 'لا')}</label></div>`;
const fld = (n: string, lab: string, req: number, type = 'text') => `<label class="fl${type === 'textarea' ? ' w' : ''}"><span>${lab}${req ? ' <b>*</b>' : ''}</span>${type === 'textarea' ? `<textarea name="${n}" rows="4"${req ? ' required' : ''}></textarea>` : `<input name="${n}" type="${type}"${req ? ' required' : ''}>`}</label>`;
const filesNote = (I: C) => `<div class="fl w"><span>${T(I, 'CV', 'السيرة الذاتية')} <b>*</b> · ${T(I, 'Cover Letter', 'رسالة التقديم')} <b>*</b></span><div class="fi">${T(I, 'Attach your CV and cover letter (maximum file size: 2MB each) to the email that opens when you submit.', 'أرفق سيرتك الذاتية ورسالة التقديم (الحد الأقصى لحجم الملف: 2 ميغابايت لكل ملف) بالبريد الذي سيفتح عند الإرسال.')}</div></div>`;
const submit = (I: C) => `<div class="fa"><button class="btn" type="submit"><span>${T(I, 'Submit', 'إرسال')}</span><i></i></button><p class="fn"></p></div>`;
const jobForm = (I: C, j: Job) => `<form class="fm" novalidate>${fld('name', T(I, 'Full Name', 'الاسم الكامل'), 1)}${fld('email', T(I, 'Email Address', 'البريد الإلكتروني'), 1, 'email')}${fld('phone', T(I, 'Phone', 'الهاتف'), 1, 'tel')}${fld('pf', T(I, 'Link to Portfolio', 'رابط ملف الأعمال'), 0, 'url')}
  <label class="fl"><span>${T(I, 'Job', 'الوظيفة')} <b>*</b></span><input name="job" value="${(j.t + (j.c ? ' – ' + j.c : '')).replace(/"/g, '&quot;')}" readonly></label>${fld('msg', T(I, 'Enter Message', 'الرسالة'), 0, 'textarea')}${filesNote(I)}
  <div class="fl w"><span>${T(I, 'Are you a Saudi National?', 'هل أنت مواطن سعودي؟')} <b>*</b></span>${yn(I, 'sa')}</div>
  <div class="fl w"><span>${T(I, '(For Non Saudis) Do you have a valid Saudi Residency Permit?', '(لغير السعوديين) هل لديك إقامة سعودية سارية؟')} <b>*</b></span>${yn(I, 'res')}</div>
  ${submit(I)}</form>`;
const genForm = (I: C) => `<form class="fm" novalidate>${fld('name', T(I, 'Full Name', 'الاسم الكامل'), 1)}${fld('email', T(I, 'Email Address', 'البريد الإلكتروني'), 1, 'email')}${fld('phone', T(I, 'Phone', 'الهاتف'), 1, 'tel')}
  <label class="fl"><span>${T(I, 'Branch', 'الفرع')} <b>*</b></span><select name="br" required><option value="">${T(I, 'Branch', 'الفرع')}</option>${[['Baghdad', 'بغداد'], ['Riyadh', 'الرياض'], ['Irbil', 'أربيل'], ['Amman', 'عمّان']].map(b => `<option value="${b[0]}">${T(I, b[0], b[1])}</option>`).join('')}</select></label>
  ${fld('pf', T(I, 'Link to Portfolio', 'رابط ملف الأعمال'), 0, 'url')}${fld('pos', T(I, 'Position', 'المسمى الوظيفي'), 1)}${fld('msg', T(I, 'Enter Message', 'الرسالة'), 0, 'textarea')}${filesNote(I)}
  <div class="fl w"><span>${T(I, 'Do you have a valid Saudi Residency Permit?', 'هل لديك إقامة سعودية سارية؟')} <b>*</b></span>${yn(I, 'res')}</div>
  ${submit(I)}</form>`;

/* the general application, in the overlay the careers page opens */
export const genHTML = (I: C) => `<div class="jd-ap"><button class="x" type="button" aria-label="Close">×</button><h2>${T(I, 'Join the Family!', 'انضم إلى العائلة!')}</h2><p class="sub">${T(I, 'Submit your application for future opportunities', 'قدّم طلبك للفرص المستقبلية')}</p>${genForm(I)}</div>`;

export const careersHTML = (I: C) => {
  const L = jobs(), cities = [...new Set(L.map(j => j.city))];
  const meta = `<b>${L.length}</b> ${T(I, 'open roles', 'وظيفة شاغرة')} · ${cities.map(c => jCity(I, c)).join(' · ')}`;
  const dl = I.ar ? ' dir="ltr"' : '';
  const body = `<div class="jb-bar"><nav class="in-yrs" id="jbF"><button class="on" data-c="">${T(I, 'All Location', 'جميع المواقع')}</button>${cities.map(c => `<button data-c="${c}">${jCity(I, c)} · ${L.filter(j => j.city === c).length}</button>`).join('')}</nav></div>
  <ul class="jb-l">${L.map(j => `<li data-c="${j.city}"><a href="/${I.l}/careers/${j.s}" dir="ltr"><div><h3>${j.t}</h3>${j.c ? `<span class="cd">${j.c}</span>` : ''}</div><span class="jlc">${jCity(I, j.city)}<small>${jCo(I, j.co)}</small></span><span class="dt">${fdt(I, j.d)}</span><span class="ar"></span></a></li>`).join('')}</ul>
  <section class="jb-x"><div${dl}><div class="wb-lbl" style="color:rgba(245,240,233,.55);margin-bottom:28px">${T(I, 'Careers', 'الوظائف')}</div><h2>${one(I, 'Can’t find a suitable <em>vacancy?</em>')}</h2></div><div${dl}>
    <p>${one(I, "DAO BADRAN operates across the Middle East with offices in Riyadh, Madinah, Jeddah, Amman, Beirut, and Baghdad. If you don’t see a current role that matches your profile, we still encourage you to share your details with us for future consideration. Our team will be in touch should a suitable opportunity arise.")}</p>
    <button class="btn" type="button" id="jbGen">${one(I, 'Submit your application for future opportunities')}<i></i></button></div></section>
  <aside class="jb-fr">${DOC.replace('M6 2h8l4 4v16H6z', 'M12 2l9 4v6c0 5-3.8 9.4-9 10-5.2-.6-9-5-9-10V6z').replace('M14 2v4h4M9 12h6M9 15h6M9 18h4', 'M12 8v5M12 16v.5')}<div${dl}><h4>${one(I, 'Stay alert to recruitment fraud:')}</h4><p>${one(I, "Please be aware that fraudulent job advertisements may circulate online, falsely claiming association with DAO BADRAN. Official communications from DAO BADRAN will always come from our official domain [@dao-badran.com or daralomran.com.sa]. We will never request sensitive financial information during the recruitment process.")}</p></div></aside>`;
  return { meta, body };
};

export const jobHTML = (I: C, j: Job) => {
  const back = `/${I.l}/careers`, all = T(I, 'All jobs', 'جميع الوظائف');
  /* short bold lines read as subheads (the prototype did this in the browser) */
  const h = j.h.replace(/<p>((?:(?!<\/p>)[\s\S])*)<\/p>/g, (m, inner: string) => {
    const t = inner.replace(/<[^>]+>/g, '').trim(), bolds = [...inner.matchAll(/<(strong|b)>([\s\S]*?)<\/\1>/g)];
    return bolds.length && bolds.length <= 2 && t.length < 70 && bolds.map(b => b[2].replace(/<[^>]+>/g, '')).join('').trim() === t ? m.replace('<p>', '<p class="sh">') : m;
  });
  return `<a class="pj-back" href="${back}" aria-label="${all}"><i></i><span>${all}</span></a>
  <div class="jd"><div><header class="jd-h"><a class="po-bk" href="${back}"><i></i>${all}</a><div class="wb-lbl">${T(I, 'Careers', 'الوظائف')} · ${jCity(I, j.city)}</div>
    <h1 dir="ltr">${j.t}</h1><div class="jd-tags">${j.c ? `<span class="g" dir="ltr">${j.c}</span>` : ''}<span>${jCity(I, j.city)}, ${jCo(I, j.co)}</span><span>${T(I, 'Posted', 'نُشرت')} ${fdt(I, j.d)}</span></div></header>
    <div class="jd-b fold" dir="ltr" id="jdB">${h}</div>
    <button type="button" class="jd-more" aria-expanded="false" aria-controls="jdB" data-more="${T(I, 'Read more', 'اقرأ المزيد')}" data-less="${T(I, 'Read less', 'عرض أقل')}"><span>${T(I, 'Read more', 'اقرأ المزيد')}</span><i class="chv"></i></button></div>
    <aside class="jd-ap ap-l"><h2>${T(I, 'Apply for this job', 'قدّم على هذه الوظيفة')}</h2><p class="sub" dir="ltr">${j.t}${j.c ? ' – ' + j.c : ''}</p>${jobForm(I, j)}</aside></div>`;
};

/* contact */
export const OFFC = [
  { c: ['Riyadh, KSA', 'الرياض، المملكة العربية السعودية'], tz: 'Asia/Riyadh', co: ['Dar Al Omran Engineering Consultancy', 'دار العمران للاستشارات الهندسية'],
    a: ['Abu Bakr Arrazi Street, Kattan Plaza\nP.O.Box 8187 – Riyadh 11482\nSaudi Arabia', 'شارع أبو بكر الرازي، كتان بلازا\nص.ب 8187 – الرياض 11482 –\nالمملكة العربية السعودية'],
    t: [['Tel.', 'هاتف', '+966 11 4652189'], ['Mobile', 'موبايل', '966 505 711 677']], e: 'dao-saudia@daralomran.com.sa', q: 'Dar Al Omran Riyadh' },
  { c: ['Amman, Jordan', 'عمان، الأردن'], tz: 'Asia/Amman', co: ['Dar Al Omran Planning, Architecture, Engineering.', 'دار العمران للتخطيط والعمارة والهندسة.'],
    a: ['Al-Baradah St.\nP.O.Box 182571 – Amman 11118\nJordan', '(29) شارع إبراهيم الخالدي\nص.ب 182571 – عمان 11118\nالأردن'],
    t: [['Tel', 'هاتف', '+962 65604200'], ['Fax', 'فاكس', '+962 65606606'], ['Mobile', 'موبايل', '+962 795538725']], e: 'dao-amman@dao-badran.com', q: 'Dar Al Omran Rasem Badran Amman', pid: 'ChIJ95yJK4agHBURd9T66NUGbfo' },
  { c: ['Baghdad, Iraq', 'بغداد، العراق'], tz: 'Asia/Baghdad', co: ['Dar Al Omran Planning, Architecture, Engineering', 'دار العمران للتخطيط والعمارة والهندسة.'],
    a: ['(18) 42 St. Karrada, Baghdad, Iraq', '(18) شارع 42، الكرادة، بغداد، العراق'],
    t: [['Tel', 'هاتف', '+962 65604200'], ['Fax', 'فاكس', '+962 65606606'], ['Mobile', 'موبايل', '+962 795538725']], e: 'dao-amman@dao-badran.com', q: 'Dar Al Omran Karrada Baghdad' }];
const SOC = [['YouTube', 'https://www.youtube.com/channel/UCfv9l3B1-o6wQOL8q9nKNpg', 'M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5A2.7 2.7 0 0 0 2.4 7.2 28 28 0 0 0 2 12a28 28 0 0 0 .4 4.8 2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9A28 28 0 0 0 22 12a28 28 0 0 0-.4-4.8zM10 15.1V8.9l5.2 3.1z'],
  ['Instagram', 'https://www.instagram.com/dar_al_omran/', 'M12 7.3A4.7 4.7 0 1 0 16.7 12 4.7 4.7 0 0 0 12 7.3zm0 7.7a3 3 0 1 1 3-3 3 3 0 0 1-3 3zm6-7.9a1.1 1.1 0 1 1-1.1-1.1A1.1 1.1 0 0 1 18 7.1zM21.9 8a5.4 5.4 0 0 0-1.5-3.9A5.4 5.4 0 0 0 16.5 2.6C15 2.5 9 2.5 7.5 2.6a5.4 5.4 0 0 0-3.9 1.5A5.4 5.4 0 0 0 2.1 8C2 9.5 2 14.5 2.1 16a5.4 5.4 0 0 0 1.5 3.9 5.4 5.4 0 0 0 3.9 1.5c1.5.1 7.5.1 9 0a5.4 5.4 0 0 0 3.9-1.5 5.4 5.4 0 0 0 1.5-3.9c.1-1.5.1-6.5 0-8z'],
  ['Facebook', 'https://www.facebook.com/DARALOMRANJORDAN', 'M14 8.5V6.6c0-.9.2-1.4 1.6-1.4h1.9V2.1A25 25 0 0 0 14.8 2c-2.7 0-4.5 1.6-4.5 4.6v1.9H7.3V12h3V22h3.7V12h3l.5-3.5z'],
  ['X', 'https://x.com/dar_al_omran', 'M17.8 3h3.1l-6.7 7.6L22 21h-6.2l-4.8-6.3L5.5 21H2.4l7.2-8.2L2 3h6.3l4.4 5.8zm-1.1 16.2h1.7L7.4 4.7H5.6z'],
  ['LinkedIn', 'https://sa.linkedin.com/company/dar-al-omran-rasem-badran', 'M6.9 21H3.2V9h3.7zM5 7.4a2.1 2.1 0 1 1 2.2-2.1A2.1 2.1 0 0 1 5 7.4zM21 21h-3.7v-5.8c0-1.4 0-3.2-2-3.2s-2.2 1.5-2.2 3.1V21H9.4V9h3.5v1.6a3.9 3.9 0 0 1 3.5-1.9c3.7 0 4.4 2.5 4.4 5.6z']];
const telH = (n: string) => 'tel:+' + n.replace(/\D/g, '');
export const socHTML = () => SOC.map(s => `<a href="${tx(s[1], s[1], 'en')}" target="_blank" rel="noopener" aria-label="${s[0]}" title="${s[0]}"><svg viewBox="0 0 24 24"><path d="${s[2]}"/></svg></a>`).join('');
export const officesHTML = (I: C) => OFFC.map(o => `<div class="ct-o"><h2>${T(I, o.c[0], o.c[1])}</h2><div class="co">${T(I, o.co[0], o.co[1])}</div><p class="ad">${T(I, o.a[0], o.a[1])}</p>
    <dl>${o.t.map(t => `<dt>${T(I, t[0], t[1])}</dt><dd><a href="${telH(one(I, t[2]))}" dir="ltr">${one(I, t[2])}</a></dd>`).join('')}</dl>
    <a class="mail" href="mailto:${one(I, o.e)}">${one(I, o.e)}</a><a class="map" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(one(I, o.q))}${o.pid && one(I, o.q) === o.q ? '&query_place_id=' + o.pid : ''}" target="_blank" rel="noopener">${T(I, 'View on map', 'عرض على الخريطة')} <i class="chv"></i></a></div>`).join('');
export const officeOptions = (I: C) => ([[T(I, 'Amman', 'عمان'), 1], [T(I, 'Riyadh', 'الرياض'), 0], [T(I, 'Baghdad', 'بغداد'), 2]] as [string, number][]);
