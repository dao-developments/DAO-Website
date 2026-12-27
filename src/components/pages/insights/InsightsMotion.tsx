'use client';
/* The ivory pages (News, Blogs, Publications, an article, Careers, a job, Contact): the prototype's motion
   (reference/app.js insReveal, V.journal ... V.job) in one scope.
   - the heading rises line by line; each story, book, office or role rises as it arrives
   - News: the archive years filter the list
   - an article: its pictures open full-screen (arrow keys, Escape); the back button steps aside at the footer
   - Careers: locations filter the roles; the general application opens over the page
   - Contact: the Riyadh office sketch draws itself
   - forms check the required fields, then open the visitor's email app with the message ready, as the prototype did */
import { cw } from '@/lib/cms/client';
import { useRef, type ReactNode } from 'react';
import { gsap, ScrollTrigger } from '@/components/motion/gsap';
import { useSectionMotion } from '@/components/motion/useSectionMotion';
import { useLenis } from '@/components/motion/SmoothScroll';
import { whenShown } from '@/components/motion/pageShown';
import { loadSketch } from '@/components/motion/sketch';

export type Kind = 'journal' | 'awards' | 'blogs' | 'publications' | 'post' | 'careers' | 'job' | 'contact' | 'faq';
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
    const T = (en: string, a: string) => cw(en, a, ar ? 'ar' : 'en');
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

    /* News: the latest four slide sideways (client, 20 Dec). The row is a native scroller that snaps to each story:
       a finger swipes it, the arrows step it, and a mouse can drag it. Only this row moves, never the page */
    const tr = kind === 'journal' ? one('#inCar') : null;
    if (tr) {
      const slides = Array.from(tr.children) as HTMLElement[], n = one('#inCarN'), pv = one<HTMLButtonElement>('.in-car-nav .pv'), nx = one<HTMLButtonElement>('.in-car-nav .nx');
      const wrap = tr.parentElement!, sgn = ar ? -1 : 1; /* in Arabic the row runs right to left, so scrollLeft counts down */
      /* one step is a story plus the gap after it (each story is narrower than the row, so the next one peeks in) */
      const w = () => (slides[1] ? Math.abs(slides[1].offsetLeft - slides[0].offsetLeft) : tr.clientWidth) || 1;
      const idx = () => Math.max(0, Math.min(slides.length - 1, Math.round(Math.abs(tr.scrollLeft) / w())));
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      /* the step is a short tween of the row's own scroll (snapping is held off while it runs, so the two never fight) */
      const go = (i: number) => {
        const left = sgn * Math.max(0, Math.min(slides.length - 1, i)) * w();
        gsap.killTweensOf(tr);
        if (reduce) { tr.scrollLeft = left; return; }
        tr.classList.add('glide');
        gsap.to(tr, { scrollLeft: left, duration: .9, ease: 'expo.out', onComplete: () => tr.classList.remove('glide') });
      };
      const show = () => { const i = idx(); if (n) n.textContent = pad(i + 1); if (pv) pv.disabled = i === 0; if (nx) nx.disabled = i === slides.length - 1; wrap.classList.toggle('end', i === slides.length - 1); };
      show();
      on(tr, 'scroll', show);
      if (pv) on(pv, 'click', () => go(idx() - 1));
      if (nx) on(nx, 'click', () => go(idx() + 1));
      on(tr, 'keydown', e => { const k = (e as KeyboardEvent).key; if (k === 'ArrowRight' || k === 'ArrowLeft') { e.preventDefault(); go(idx() + ((k === 'ArrowRight') === !ar ? 1 : -1)); } });
      /* a mouse drag: the row follows the pointer, then settles on the nearest story (or the next one after a flick) */
      let x0 = 0, s0 = 0, t0 = 0, moved = false, down = false;
      let pid = -1, x1 = 0;
      on(tr, 'pointerdown', e => { const p = e as PointerEvent; if (p.pointerType !== 'mouse' || p.button) return; p.preventDefault(); gsap.killTweensOf(tr); tr.classList.remove('glide'); down = true; moved = false; pid = p.pointerId; x0 = x1 = p.clientX; s0 = tr.scrollLeft; t0 = performance.now(); });
      on(window, 'pointermove', e => {
        if (!down) return; x1 = (e as PointerEvent).clientX; const dx = x1 - x0;
        if (!moved && Math.abs(dx) > 6) { moved = true; tr.classList.add('drag'); try { tr.setPointerCapture(pid); } catch {} } /* held, so the drag ends cleanly even outside the window */
        if (moved) tr.scrollLeft = s0 - dx;
      });
      const end = () => {
        if (!down) return; down = false; if (!moved) return;
        const dx = x1 - x0, fast = Math.abs(dx) / Math.max(1, performance.now() - t0) > .5;
        const from = Math.round(Math.abs(s0) / w()), step = Math.abs(dx) > w() * .18 || fast ? (dx < 0) === !ar ? 1 : -1 : 0;
        tr.classList.remove('drag'); go(Math.max(0, Math.min(slides.length - 1, from + step)));
      };
      /* a cancelled drag (the browser took the pointer) settles too, so the row is never left between two stories */
      on(window, 'pointerup', end); on(window, 'pointercancel', end); on(tr, 'lostpointercapture', end);
      /* a drag is not a click on the story */
      on(tr, 'click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } });
      on(window, 'resize', () => { tr.scrollLeft = sgn * idx() * w(); });
    }

    /* FAQ: opening an answer that names a project brings that project's photo beside it ("toggle" does not bubble, so
       it is caught on the way down); the page's length changed, so the scroll triggers are measured again */
    if (kind === 'faq') {
      const onToggle = (e: Event) => {
        const d = e.target as HTMLDetailsElement, p = d.open && d.dataset.p;
        if (p) all('.fq-p figure').forEach(f => f.classList.toggle('on', f.dataset.k === p));
        ScrollTrigger.refresh();
      };
      el.addEventListener('toggle', onToggle, true); offs.push(() => el.removeEventListener('toggle', onToggle, true));
    }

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
        mailTo({ to: br === 'Amman' ? 'dao-amman@dao-badran.com' : br === 'Riyadh' ? 'dao-saudia@daralomran.com.sa' : 'dao-amman@dao-badran.com', subject: `Application · ${val(f, 'pos')} · ${val(f, 'name')}`,
          lines: [`Full Name: ${val(f, 'name')}`, `Email: ${val(f, 'email')}`, `Phone: ${val(f, 'phone')}`, `Branch: ${br}`, `Portfolio: ${val(f, 'pf')}`, `Position: ${val(f, 'pos')}`, `Valid Saudi Residency Permit: ${val(f, 'res')}`, '', val(f, 'msg'), '', '[Attach CV and Cover Letter]'] });
        sent(f); });
    }

    /* a job: the description folds after its opening; "Read more" opens it (client, 20 Dec). A short one stays open */
    const jb = kind === 'job' ? one('#jdB') : null, jm = one<HTMLButtonElement>('.jd-more');
    if (jb && jm) {
      if (jb.scrollHeight <= jb.clientHeight + 40) { jb.classList.remove('fold'); jm.hidden = true; }
      on(jm, 'click', () => {
        const open = jb.classList.toggle('open');
        jm.setAttribute('aria-expanded', String(open));
        jm.querySelector('span')!.textContent = (open ? jm.dataset.less : jm.dataset.more) || '';
        if (!open) { const top = jb.getBoundingClientRect().top; if (top < 0) lenisRef.current ? lenisRef.current.scrollTo(jb, { offset: -120, duration: .8 }) : jb.scrollIntoView(); }
        ScrollTrigger.refresh();
      });
    }

    /* a job: its application */
    if (kind === 'job' && jobMail) {
      const f = one<HTMLFormElement>('.jd-ap form')!;
      on(f, 'submit', e => { e.preventDefault(); if (!fmCheck(f)) return;
        mailTo({ to: jobMail, subject: `Application · ${val(f, 'job')} · ${val(f, 'name')}`,
          lines: [`Full Name: ${val(f, 'name')}`, `Email: ${val(f, 'email')}`, `Phone: ${val(f, 'phone')}`, `Portfolio: ${val(f, 'pf')}`, `Job: ${val(f, 'job')}`, `Saudi National: ${val(f, 'sa')}`, `Valid Saudi Residency Permit: ${val(f, 'res')}`, '', val(f, 'msg'), '', '[Attach CV and Cover Letter]'] });
        sent(f); });
    }

    /* Contact: the form, the sketch (local times removed, client 16 Dec) */
    let sketch: Promise<SVGPathElement[]> | null = null;
    if (kind === 'contact') {
      const OFF = ['dao-saudia@daralomran.com.sa', 'dao-amman@dao-badran.com', 'dao-amman@dao-badran.com'];
      const f = one<HTMLFormElement>('#ctForm')!;
      /* arriving from a branch's "Contact" link in the footer: that office is already chosen */
      const pick = new URLSearchParams(location.search).get('office'), osel = f.elements.namedItem('office') as HTMLSelectElement | null;
      if (osel && pick && [...osel.options].some(o => o.value === pick)) osel.value = pick;
      on(f, 'submit', e => { e.preventDefault(); if (!fmCheck(f)) return; const sel = f.elements.namedItem('office') as HTMLSelectElement;
        mailTo({ to: OFF[+sel.value], subject: `Website enquiry · ${val(f, 'name')}`, lines: [`Name: ${val(f, 'name')}`, `Email: ${val(f, 'email')}`, `Phone: ${val(f, 'phone')}`, `Office: ${sel.selectedOptions[0].text}`, '', val(f, 'msg')] });
        one('#ctNote')!.textContent = T('Your email app will open with your message ready to send.', 'سيفتح تطبيق البريد لديك والرسالة جاهزة للإرسال.'); });
    }
    /* the header sketch beside the title (Contact: Kattan Plaza; Careers: the studio desk, client 16 Dec) draws itself */
    const hsk = one('.ct-sk .sk'); if (hsk) sketch = loadSketch(hsk);

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const intro = gsap.timeline({ paused: true });
      const heroKids = all('.in-hero > *:not(.in-sk):not(.ct-sk), .in-hs > div > *, .ct-h > div > *').filter(n => !n.matches('.in-hs > div, .ct-h > div'));
      if (heroKids.length) intro.from(heroKids, { y: 30, opacity: 0, duration: 1.2, stagger: .08, ease: 'expo.out' }, .2);
      if (kind === 'post') intro.from(all('.po-h > *'), { y: 30, opacity: 0, duration: 1.3, stagger: .08, ease: 'expo.out' }, .2).from(all('.po-f'), { y: 60, opacity: 0, duration: 1.4, ease: 'expo.out' }, .4);
      if (kind === 'job') intro.from(all('.jd-h > *'), { y: 30, opacity: 0, duration: 1.2, stagger: .07, ease: 'expo.out' }, .2).from(all('.jd-ap'), { y: 50, opacity: 0, duration: 1.3, ease: 'expo.out' }, .4);
      if (kind === 'careers') intro.from(all('.jb-l li'), { y: 24, opacity: 0, duration: 1, stagger: .04, ease: 'expo.out' }, .35);
      if (kind === 'contact') intro.from(all('.ct-o'), { y: 40, opacity: 0, duration: 1.2, stagger: .1, ease: 'expo.out' }, .3);
      if (sketch) {
        intro.from(all('.ct-sk figcaption'), { opacity: 0, duration: 1 }, 3.2);
        sketch.then(ps => { if (!ps.length) return; gsap.set(ps, { strokeDasharray: 1, strokeDashoffset: 1 }); intro.to(ps, { strokeDashoffset: 0, duration: .5, ease: 'power1.out', stagger: { amount: 3.4 } }, .4); });
      }
      all('[data-in]').forEach(n => gsap.from(n, { y: 40, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: n, start: 'top 90%' } }));
      return whenShown(() => intro.play());
    });
    return () => offs.forEach(f => f());
  }, { scope: root });
  return <main ref={root} className={className} data-v={kind}>{children}</main>;
}
