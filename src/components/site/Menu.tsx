'use client';
/* Full-screen menu (phones), a copy of the prototype's #menu: it wipes down with clip-path,
   the links rise in one after another, and a photo previews the hovered entry on wide screens.
   While it is open the page does not scroll (Lenis stopped). */
import { useCms } from '@/lib/cms/client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import type { Locale } from '@/lib/i18n';
import { MENU, MENU_FOOT, NAV, isGroup } from '@/lib/nav';
import { gsap } from '@/components/motion/gsap';
import { useLenis } from '@/components/motion/SmoothScroll';
import s from './Menu.module.css';

const pad = (n: number) => String(n).padStart(2, '0');

export default function Menu({ locale, open, onClose, activeKey, current }: { locale: Locale; open: boolean; onClose: () => void; activeKey: string; current: string }) {
  const root = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const lenis = useLenis();
  const { cw, cpic } = useCms(locale);
  const [armed, setArmed] = useState(false);
  const [pv, setPv] = useState(0);
  const was = useRef(false);
  const instant = useRef(false);
  const lastPath = useRef(current);

  /* a link to another page closes the menu at once (the new page takes over), as in the prototype */
  useEffect(() => {
    if (current !== lastPath.current) { lastPath.current = current; if (open) { instant.current = true; onClose(); } }
  }, [current, open, onClose]);

  useEffect(() => {
    const el = root.current; if (!el || open === was.current) return;
    was.current = open;
    const ctx = gsap.context(() => {
      const fast = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const links = el.querySelectorAll('[data-mn]');
      if (open) {
        setArmed(true);
        setPv(Math.max(0, MENU.findIndex(m => m.key === activeKey)));
        lenis?.stop(); if (!lenis) document.documentElement.style.overflow = 'hidden';
        gsap.timeline()
          .set(el, { visibility: 'visible' })
          .fromTo(el, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: fast ? 0 : 1.1, ease: 'expo.inOut' })
          .fromTo(links, { yPercent: 110 }, { yPercent: 0, duration: fast ? 0 : 1.2, ease: 'expo.out', stagger: fast ? 0 : .045 }, fast ? 0 : .45)
          .fromTo(el.querySelectorAll('[data-fade]'), { opacity: 0 }, { opacity: 1, duration: fast ? 0 : .8 }, fast ? 0 : .6);
        closeBtn.current?.focus();
      } else {
        lenis?.start(); document.documentElement.style.overflow = '';
        if (instant.current || fast) { instant.current = false; gsap.set(el, { visibility: 'hidden', clipPath: 'inset(0% 0% 100% 0%)' }); return; }
        gsap.timeline()
          .to(el, { clipPath: 'inset(0% 0% 100% 0%)', duration: .9, ease: 'expo.inOut' })
          .set(el, { visibility: 'hidden' });
      }
    }, el);
    return () => ctx.kill();
  }, [open, lenis, activeKey]);

  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open, onClose]);

  const href = (p: string) => `/${locale}${p ? '/' + p : ''}`;
  /* a link to the page already open: close the menu and glide to the top (an explicit press) */
  const go = (p: string) => () => { if (p !== current) return; onClose(); if (lenis) lenis.scrollTo(0, { duration: 1.4, force: true }); /* force: Lenis is still stopped until the close runs */ else window.scrollTo({ top: 0 }); };

  return (
    <div ref={root} id="site-menu" className={s.menu} data-lenis-prevent role="dialog" aria-modal="true" aria-hidden={!open} aria-label={cw('Menu', 'القائمة')} inert={!open}>
      <div className={s.top} data-fade>
        <Image src={cpic(`/img/logo-w-${locale}.png`)} alt={cw('Dar Al Omran', 'دار العمران')} width={locale === 'ar' ? 535 : 547} height={220} />
        <button ref={closeBtn} type="button" className={s.close} onClick={onClose}>
          <span>{cw('Close', 'إغلاق')}</span><span className={s.x}><i /><i /></span>
        </button>
      </div>
      <nav className={s.nav}>
        {MENU.map((m, i) => {
          const g = NAV.find(n => n.key === m.key);
          const tabs = g && isGroup(g) && g.tabs.length > 1 ? g.tabs : null;
          return (
            <span key={m.key} className={s.mn}>
              <Link data-mn href={href(m.path)} prefetch={false} className={activeKey === m.key ? s.on : ''}
                onPointerEnter={() => setPv(i)} onClick={go(m.path)}>
                <small>{pad(i + 1)}</small>{cw(m.label.en, m.label.ar)}
              </Link>
              {tabs && <span className={s.sub}>{tabs.map(t => <Link key={t.path} href={href(t.path)} prefetch={false} onClick={go(t.path)}>{cw(t.label.en, t.label.ar)}</Link>)}</span>}
            </span>
          );
        })}
      </nav>
      <div className={s.pv} aria-hidden>
        {armed && MENU.map((m, i) => <Image key={m.key} src={cpic(m.img)} alt="" fill sizes="40vw" quality={70} className={i === pv ? s.pvOn : ''} />)}
      </div>
      <div className={s.ft} data-fade>
        <span className={s.arName}>دار العمران</span>
        <span>{cw(MENU_FOOT.cities.en, MENU_FOOT.cities.ar)}</span>
        <span>{cw(MENU_FOOT.line.en, MENU_FOOT.line.ar)}</span>
      </div>
    </div>
  );
}
