'use client';
/* The ivory pages (News, Blogs, Publications, an article, Careers, a job, Contact): the prototype's motion
   (reference/app.js insReveal, V.journal ... V.job) in one scope.
   - the heading rises line by line; each story, book, office or role rises as it arrives
   - News: the archive years filter the list
   - an article: its pictures open full-screen (arrow keys, Escape); the back button steps aside at the footer
   - Careers: locations filter the roles; the general application opens over the page
   - Contact: each office shows its local time; the Riyadh office sketch draws itself
   - forms check the required fields, then open the visitor's email app with the message ready, as the prototype did */
import { useRef, type ReactNode } from 'react';
import { gsap, ScrollTrigger } from '@/components/motion/gsap';
import { useSectionMotion } from '@/components/motion/useSectionMotion';
import { useLenis } from '@/components/motion/SmoothScroll';
import { whenShown } from '@/components/motion/pageShown';
import { loadSketch } from '@/components/motion/sketch';

export type Kind = 'journal' | 'awards' | 'blogs' | 'publications' | 'post' | 'careers' | 'job' | 'contact';
type Mail = { to: string; subject: string; lines: string[] };

const pad = (n: number) => String(n).padStart(2, '0');
const mailTo = (m: Mail) => { location.href = `mailto:${m.to}?subject=${encodeURIComponent(m.subject)}&body=${encodeURIComponent(m.lines.join('\n'))}`; };
const fmCheck = (f: HTMLFormElement) => {
  let ok = true;
  f.querySelectorAll<HTMLInputElement>('[required]').forEach(i => {
    const bad = i.type === 'radio' ? !Array.from(f.querySelectorAll<HTMLInputElement>(`[name="${i.name}"]`)).some(r => r.checked) : !i.value.trim() || (i.type === 'email' && !/^\S+@\S+\.\S+$/.test(i.value));
    (i.type === 'radio' ? i.closest('.rd')! : i).classList.toggle('bad', bad); if (bad) ok = false;
  });
  return ok;
};
const val = (f: HTMLFormElement, n: string) => {
  const e = f.elements.namedItem(n) as HTMLInputElement | RadioNodeList | null;
  if (e && 'value' in e && e.value) return e.value;
  return Array.from(f.querySelectorAll<HTMLInputElement>(`[name="${n}"]`)).find(r => r.checked)?.value || '';
};

export default function InsightsMotion({ className, kind, ar, jobMail, children }: { className: string; kind: Kind; ar: boolean; jobMail?: string; children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const lenis = useLenis();
  const lenisRef = useRef(lenis); lenisRef.current = lenis;
  useSectionMotion(() => {
    const el = root.current!;
    const all = <E extends Element = HTMLElement>(s: string) => Array.from(el.querySelectorAll<E>(s));
    const one = <E extends Element = HTMLElement>(s: string) => el.querySelector<E>(s);
    const T = (en: string, a: string) => (ar ? a : en);
    const offs: (() => void)[] = [];
    const on = (t: EventTarget, ev: string, f: EventListener) => { t.addEventListener(ev, f); offs.push(() => t.removeEventListener(ev, f)); };
    const sent = (f: HTMLFormElement) => { f.querySelector('.fn')!.textContent = T('Your email app will open with your application ready. Please attach your CV and cover letter before sending.', 'سيفتح تطبيق البريد لديك وطلبك جاهز. يرجى إرفاق السيرة الذاتية ورسالة التقديم قبل الإرسال.'); };

    /* News: archive years */
    if (kind === 'journal') on(el, 'click', e => {
      const b = (e.target as Element).closest<HTMLElement>('#inYrs button'); if (!b) return;
      all('#inYrs button').forEach(x => x.classList.toggle('on', x === b));
      all('.in-yr').forEach(g => { g.style.display = !b.dataset.y || g.dataset.y === b.dataset.y ? '' : 'none'; });
      ScrollTrigger.refresh();
      const a = one('.in-ar'); if (a) lenisRef.current ? lenisRef.current.scrollTo(a, { offset: -90, duration: 1 }) : a.scrollIntoView();
    });

    /* the back button steps aside when the footer arrives */
    const pjb = one('.pj-back'), ft = document.querySelector('footer');
    if (pjb && ft) ScrollTrigger.create({ trigger: ft, start: 'top 92%', onToggle: st => pjb.classList.toggle('away', st.isActive) });

    /* article pictures, full-screen */
    if (kind === 'post') {
      const LB = one('#lb')!, LI = one<HTMLImageElement>('#lbI')!, LC = one('#lbC')!;
      const ims = all<HTMLImageElement>('.po-f img, .po-b img'), list = ims.map(m => m.getAttribute('src')!);
      let k = 0, open = false;
      const show = () => { LI.src = list[k]; LC.textContent = `${pad(k + 1)} / ${pad(list.length)}`; gsap.fromTo(LI, { opacity: 0, scale: .97 }, { opacity: 1, scale: 1, duration: .6, ease: 'expo.out' }); };
      const close = () => { open = false; gsap.to(LB, { autoAlpha: 0, duration: .4 }); lenisRef.current?.start(); };
      const step = (d: number) => { k = (k + d + list.length) % list.length; show(); };
      ims.forEach(m => { m.style.cursor = 'zoom-in'; });
      on(el, 'click', e => {
        const t = e.target as Element;
        if (t.closest('#lbX')) return close();
        if (t.closest('#lbP')) return step(-1);
        if (t.closest('#lbN')) return step(1);
        const i = ims.indexOf(t as HTMLImageElement); if (i < 0) return;
        k = i; open = true; lenisRef.current?.stop(); gsap.to(LB, { autoAlpha: 1, duration: .5 }); show();
      });
      on(window, 'keydown', e => { const kk = (e as KeyboardEvent).key; if (!open) return; if (kk === 'Escape') close(); if (kk === 'ArrowRight') step(1); if (kk === 'ArrowLeft') step(-1); });
      offs.push(() => { if (open) lenisRef.current?.start(); });
    }

    /* Careers: locations, and the general application */
    if (kind === 'careers') {
      const ov = one('#jbOv')!;
      const closeGen = () => { ov.classList.remove('on'); lenisRef.current?.start(); };
      on(el, 'click', e => {
        const t = e.target as Element;
        const b = t.closest<HTMLElement>('#jbF button');
        if (b) { all('#jbF button').forEach(x => x.classList.toggle('on', x === b)); all<HTMLElement>('.jb-l li').forEach(li => { li.style.display = !b.dataset.c || li.dataset.c === b.dataset.c ? '' : 'none'; }); ScrollTrigger.refresh(); return; }
        if (t.closest('#jbGen')) { ov.classList.add('on'); lenisRef.current?.stop(); return; }
        if (t === ov || t.closest('#jbOv .x')) closeGen();
      });
      on(window, 'keydown', e => { if ((e as KeyboardEvent).key === 'Escape' && ov.classList.contains('on')) closeGen(); });
      offs.push(() => { if (ov.classList.contains('on')) lenisRef.current?.start(); });
      const f = ov.querySelector('form')!;
      on(f, 'submit', e => { e.preventDefault(); if (!fmCheck(f)) return; const br = val(f, 'br');
        mailTo({ to: br === 'Amman' ? 'dao-amman@dao-badran.com' : br === 'Riyadh' ? 'dao-saudia@daralomran.com.sa' : 'dao-iraq@dao-badran.com', subject: `Application · ${val(f, 'pos')} · ${val(f, 'name')}`,
          lines: [`Full Name: ${val(f, 'name')}`, `Email: ${val(f, 'email')}`, `Phone: ${val(f, 'phone')}`, `Branch: ${br}`, `Portfolio: ${val(f, 'pf')}`, `Position: ${val(f, 'pos')}`, `Valid Saudi Residency Permit: ${val(f, 'res')}`, '', val(f, 'msg'), '', '[Attach CV and Cover Letter]'] });
        sent(f); });
    }

    /* a job: its application */
    if (kind === 'job' && jobMail) {
      const f = one<HTMLFormElement>('.jd-ap form')!;
      on(f, 'submit', e => { e.preventDefault(); if (!fmCheck(f)) return;
        mailTo({ to: jobMail, subject: `Application · ${val(f, 'job')} · ${val(f, 'name')}`,
          lines: [`Full Name: ${val(f, 'name')}`, `Email: ${val(f, 'email')}`, `Phone: ${val(f, 'phone')}`, `Portfolio: ${val(f, 'pf')}`, `Job: ${val(f, 'job')}`, `Saudi National: ${val(f, 'sa')}`, `Valid Saudi Residency Permit: ${val(f, 'res')}`, '', val(f, 'msg'), '', '[Attach CV and Cover Letter]'] });
        sent(f); });
    }

    /* Contact: local times, the form, the sketch */
    let sketch: Promise<SVGPathElement[]> | null = null;
    if (kind === 'contact') {
      const tick = () => all('[data-tz]').forEach(b => { try { b.textContent = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: b.dataset.tz }).format(new Date()); } catch { /* unknown zone */ } });
      tick(); const iv = setInterval(tick, 20000); offs.push(() => clearInterval(iv));
      const OFF = ['dao-saudia@daralomran.com.sa', 'dao-amman@dao-badran.com', 'dao-iraq@dao-badran.com'];
      const f = one<HTMLFormElement>('#ctForm')!;
      on(f, 'submit', e => { e.preventDefault(); if (!fmCheck(f)) return; const sel = f.elements.namedItem('office') as HTMLSelectElement;
        mailTo({ to: OFF[+sel.value], subject: `Website enquiry · ${val(f, 'name')}`, lines: [`Name: ${val(f, 'name')}`, `Email: ${val(f, 'email')}`, `Phone: ${val(f, 'phone')}`, `Office: ${sel.selectedOptions[0].text}`, '', val(f, 'msg')] });
        one('#ctNote')!.textContent = T('Your email app will open with your message ready to send.', 'سيفتح تطبيق البريد لديك والرسالة جاهزة للإرسال.'); });
      const sk = one('.ct-sk .sk'); if (sk) sketch = loadSketch(sk);
    }

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const intro = gsap.timeline({ paused: true });
      const heroKids = all('.in-hero > *:not(.in-sk):not(.ct-sk), .in-hs > div > *, .ct-h > div > *').filter(n => !n.matches('.in-hs > div, .ct-h > div'));
      if (heroKids.length) intro.from(heroKids, { y: 30, opacity: 0, duration: 1.2, stagger: .08, ease: 'expo.out' }, .2);
      if (kind === 'post') intro.from(all('.po-h > *'), { y: 30, opacity: 0, duration: 1.3, stagger: .08, ease: 'expo.out' }, .2).from(all('.po-f'), { y: 60, opacity: 0, duration: 1.4, ease: 'expo.out' }, .4);
      if (kind === 'job') intro.from(all('.jd-h > *'), { y: 30, opacity: 0, duration: 1.2, stagger: .07, ease: 'expo.out' }, .2).from(all('.jd-ap'), { y: 50, opacity: 0, duration: 1.3, ease: 'expo.out' }, .4);
      if (kind === 'careers') intro.from(all('.jb-l li'), { y: 24, opacity: 0, duration: 1, stagger: .04, ease: 'expo.out' }, .35);
      if (kind === 'contact') {
        intro.from(all('.ct-o'), { y: 40, opacity: 0, duration: 1.2, stagger: .1, ease: 'expo.out' }, .3).from(all('.ct-sk figcaption'), { opacity: 0, duration: 1 }, 3.2);
        sketch?.then(ps => { if (!ps.length) return; gsap.set(ps, { strokeDasharray: 1, strokeDashoffset: 1 }); intro.to(ps, { strokeDashoffset: 0, duration: .5, ease: 'power1.out', stagger: { amount: 3.4 } }, .4); });
      }
      all('[data-in]').forEach(n => gsap.from(n, { y: 40, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: n, start: 'top 90%' } }));
      return whenShown(() => intro.play());
    });
    return () => offs.forEach(f => f());
  }, { scope: root });
  return <main ref={root} className={className} data-v={kind}>{children}</main>;
}
