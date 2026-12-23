'use client';
/* Site header, a copy of the prototype's #nav (reference/index.html, app.js "NAV + MENU").
   - home: white logo and links over the photo; other pages: ivory bar once scrolled (> 60 px)
   - hides on a real scroll down, shows on a real scroll up (48 px of slack), never in the first 70% of a screen
   - About and Insights open a simple dropdown of links (client, 15 Dec: no photo preview); Work has one link and no dropdown.
     The hover area covers the full header height and the chevron, the panel joins it with no gap, and it closes
     0.2 s after the pointer leaves. Keyboard: focus opens it, Esc closes it. Touch: the first tap opens it.
   - phones: a Menu button opens the full-screen menu (Menu.tsx)
   Scroll state is written straight to the element's classes: no React render per scroll frame. */
import { useCms } from '@/lib/cms/client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { other, type Locale } from '@/lib/i18n';
import { NAV, isGroup } from '@/lib/nav';
import { useLenis } from '@/components/motion/SmoothScroll';
import Menu from './Menu';
import s from './Header.module.css';

/** which header key (and which tab) a path belongs to */
function activeOf(path: string) {
  /* an article belongs to Insights, a role to Careers (as the prototype's setNav) */
  if (path.startsWith('post/')) return { key: 'insights', tab: '' };
  if (path.startsWith('careers/')) return { key: 'careers', tab: '' };
  for (const n of NAV) {
    if (isGroup(n)) { const t = n.tabs.find(x => path === x.path || path.startsWith(x.path + '/')); if (t) return { key: n.key, tab: t.path }; }
    else if (path === n.path) return { key: n.key, tab: n.path };
  }
  return { key: path === '' ? 'home' : '', tab: '' };
}

export default function Header({ locale }: { locale: Locale }) {
  const pathname = usePathname() || `/${locale}`;
  const rest = pathname.replace(/^\/(en|ar)(\/|$)/, '');
  const isHome = rest === '';
  const { cw, cpic } = useCms(locale);
  const act = activeOf(rest);
  const lenis = useLenis();
  const ref = useRef<HTMLElement>(null);
  const [menu, setMenu] = useState(false);
  const menuRef = useRef(false);
  menuRef.current = menu;
  const [open, setOpen] = useState('');            // key of the open dropdown
  const openRef = useRef('');
  openRef.current = open;
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const show = (k: string) => { clearTimeout(timer.current); setOpen(k); };
  const hideSoon = () => { clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(''), 200); };
  const close = () => { clearTimeout(timer.current); setOpen(''); };

  /* white / solid / hidden, from the one scroll engine (or the native scroll when reduced motion turns Lenis off) */
  useEffect(() => {
    const el = ref.current; if (!el) return;
    let lastY = 0;
    const state = () => {
      const y = lenis ? lenis.scroll : window.scrollY;
      let w = menuRef.current || isHome;
      if (!w) document.querySelectorAll<HTMLElement>('[data-navw]').forEach(sec => { const b = sec.getBoundingClientRect(); if (b.top <= 34 && b.bottom > 34) w = true; });
      el.classList.toggle(s.w, w);
      el.classList.toggle(s.solid, y > 60);
      const hidden = el.classList.contains(s.hide);
      if (menuRef.current || y < window.innerHeight * .7) { el.classList.remove(s.hide); lastY = y; }
      else if (y - lastY > 48) { el.classList.add(s.hide); lastY = y; }
      else if (lastY - y > 48) { el.classList.remove(s.hide); lastY = y; }
      else if (hidden ? y > lastY : y < lastY) lastY = y;
      el.toggleAttribute('data-hide', el.classList.contains(s.hide));
      if (openRef.current && el.classList.contains(s.hide)) setOpen('');
    };
    state();
    if (lenis) lenis.on('scroll', state); else window.addEventListener('scroll', state, { passive: true });
    window.addEventListener('resize', state);
    return () => {
      if (lenis) lenis.off('scroll', state); else window.removeEventListener('scroll', state);
      window.removeEventListener('resize', state);
    };
  }, [lenis, isHome, menu]);

  /* a new page closes the dropdown; a tap outside or Esc closes it too */
  useEffect(() => { close(); }, [pathname]);
  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => { if (!(e.target as Element).closest?.(`[data-dd="${open}"]`)) close(); };
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      document.querySelector<HTMLElement>(`[data-dd="${open}"] > a`)?.focus();
      close();
    };
    document.addEventListener('pointerdown', down);
    document.addEventListener('keydown', key);
    return () => { document.removeEventListener('pointerdown', down); document.removeEventListener('keydown', key); };
  }, [open]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const href = (p: string) => `/${locale}${p ? '/' + p : ''}`;
  const langHref = `/${other(locale)}${rest ? '/' + rest : ''}`;

  return (
    <>
      <header ref={ref} id="nav" className={`${s.nav} ${isHome ? s.w : ''}`}>
        <Link href={href('')} prefetch={false} className={s.logo} aria-label={cw('Dar Al Omran · Rasem Badran', 'دار العمران · راسم بدران')}>
          <Image className={s.l1} src={cpic(`/img/logo-g-${locale}.png`)} alt="" width={locale === 'ar' ? 535 : 547} height={220} sizes="140px" priority={!isHome} />
          <Image className={s.l2} src={cpic(`/img/logo-w-${locale}.png`)} alt="" width={locale === 'ar' ? 535 : 547} height={220} sizes="140px" priority={isHome} />
        </Link>
        <nav className={s.r} aria-label={cw('Main', 'الرئيسية')}>
          {NAV.map(n => {
            const on = act.key === n.key ? s.on : '';
            if (!isGroup(n)) return <Link key={n.key} href={href(n.path)} className={`${s.top} ${on}`} prefetch={false}>{cw(n.label.en, n.label.ar)}</Link>;
            if (n.tabs.length < 2) return <div key={n.key} className={`${s.nd} ${s.solo}`}><Link href={href(n.path)} className={on} prefetch={false}>{cw(n.label.en, n.label.ar)}</Link></div>;
            const isOpen = open === n.key;
            return (
              <div key={n.key} data-dd={n.key} className={`${s.nd} ${isOpen ? s.open : ''}`}
                onPointerEnter={e => { if (e.pointerType !== 'touch') show(n.key); }}
                onPointerLeave={e => { if (e.pointerType !== 'touch') hideSoon(); }}
                onFocus={() => show(n.key)}
                onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget as Node)) hideSoon(); }}>
                <Link href={href(n.path)} className={on} prefetch={false} aria-expanded={isOpen}
                  onPointerDown={e => { (e.currentTarget as HTMLElement).dataset.pt = e.pointerType; }}
                  onClick={e => {
                    /* on a touch screen the first tap opens the list, the second follows the link */
                    if ((e.currentTarget as HTMLElement).dataset.pt === 'touch' && !isOpen) { e.preventDefault(); show(n.key); }
                  }}>{cw(n.label.en, n.label.ar)}</Link>
                <div className={s.dd}>
                  <div className={s.ddIn}>
                    {n.tabs.map(t => (
                      <Link key={t.path} href={href(t.path)} prefetch={false} className={act.tab === t.path ? s.on : ''}
                        tabIndex={isOpen ? 0 : -1}
                        onClick={e => { close(); (e.currentTarget as HTMLElement).blur(); }}>{cw(t.label.en, t.label.ar)}</Link>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
          <Link href={langHref} prefetch={false} className={s.ar} hrefLang={other(locale)} title={cw('العربية', 'English')}>{cw('ع', 'EN')}</Link>
          <button type="button" className={s.mbtn} onClick={() => setMenu(true)} aria-expanded={menu} aria-controls="site-menu">
            <span>{cw('Menu', 'القائمة')}</span><span className={s.bars}><i /><i /></span>
          </button>
        </nav>
      </header>
      <Menu locale={locale} open={menu} onClose={() => setMenu(false)} activeKey={act.key} current={rest} />
    </>
  );
}
