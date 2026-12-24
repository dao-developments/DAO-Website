import Script from 'next/script';
import type { Locale } from '@/lib/i18n';

/*
 * The old site's Google tags, copied as they loaded on 24 Dec 2026:
 *  - English (www.dao-badran.com): Google tag GT-5MGB5TB9 (GA4 G-2EYCT55SBX),
 *    Google Ads AW-16542188478, Tag Manager GTM-K5FSR72S.
 *  - Arabic (ar.dao-badran.com): Google tag GT-K8HJGTFP (GA4 G-DF4FMC8EWF).
 *  - Site Kit's click events: contact_link_click and outbound_link_click.
 * They run only on dao-badran.com, so test and preview addresses stay out of the numbers.
 */
const TAGS = {
  en: { gtag: ['GT-5MGB5TB9', 'AW-16542188478'], gtm: 'GTM-K5FSR72S' },
  ar: { gtag: ['GT-K8HJGTFP'], gtm: null },
} as const;

export default function Analytics({ locale }: { locale: Locale }) {
  const t = TAGS[locale];
  const code = `(function(){
var h=location.hostname;if(!/(^|\\.)dao-badran\\.com$/.test(h))return;
var ids=${JSON.stringify(t.gtag)},gtm=${JSON.stringify(t.gtm)},d=document;
function add(src){var s=d.createElement('script');s.async=true;s.src=src;d.head.appendChild(s);}
window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;
add('https://www.googletagmanager.com/gtag/js?id='+ids[0]);
gtag('set','linker',{domains:[h]});gtag('js',new Date());
ids.forEach(function(id){gtag('config',id);});
if(gtm){dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});add('https://www.googletagmanager.com/gtm.js?id='+gtm);}
var CONTACT={'tel:':'phone','mailto:':'email','sms:':'sms','smsto:':'sms','whatsapp:':'whatsapp'};
d.addEventListener('click',function(e){try{
var a=e.target&&e.target.closest&&e.target.closest('a[href]');if(!a)return;var u=new URL(a.href);
var web=u.protocol==='http:'||u.protocol==='https:',extra=web?{transport_type:'beacon'}:{};
var type=CONTACT[u.protocol]||(web&&/^(wa\\.me|api\\.whatsapp\\.com|web\\.whatsapp\\.com)$/.test(u.hostname.replace(/^www\\./,''))?'whatsapp':null);
if(type){gtag('event','contact_link_click',Object.assign({link_type:type,event_source:'site-kit'},extra));return;}
if(!web||u.hostname===h)return;
var rel=(a.getAttribute('rel')||'').toLowerCase().split(/[\\s,]+/).filter(function(r){return r==='sponsored'||r==='ugc'||r==='nofollow';}).join(' ');
if(rel)gtag('event','outbound_link_click',Object.assign({link_rel:rel,link_url:u.href,link_domain:u.hostname,event_source:'site-kit'},extra));
}catch(_){}});
})();`;
  return <Script id="google-tags" strategy="afterInteractive">{code}</Script>;
}
