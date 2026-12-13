'use client';
/* Site header, a copy of the prototype's #nav (reference/index.html, app.js "NAV + MENU").
   - home: white logo and links over the photo; other pages: ivory bar once scrolled (> 60 px)
   - hides on a real scroll down, shows on a real scroll up (48 px of slack), never in the first 70% of a screen
   - About and Insights open a dropdown with a photo preview; Work has one link and no dropdown
   - phones: a Menu button opens the full-screen menu (Menu.tsx)
   Scroll state is written straight to the element's classes: no React render per scroll frame. */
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
  const act = activeOf(rest);
  const lenis = useLenis();
  const ref = useRef<HTMLElement>(null);
  const [menu, setMenu] = useState(false);
  const menuRef = useRef(false);
  menuRef.current = menu;
  const [shut, setShut] = useState('');            // the dropdown just used stays closed until the pointer leaves it
  const [armed, setArmed] = useState<Record<string, boolean>>({}); // preview photos load on first hover / focus
  const [pv, setPv] = useState<Record<string, number>>({});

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
    };
    state();
    if (lenis) lenis.on('scroll', state); else window.addEventListener('scroll', state, { passive: true });
    window.addEventListener('resize', state);
    return () => {
      if (lenis) lenis.off('scroll', state); else window.removeEventListener('scroll', state);
      window.removeEventListener('resize', state);
    };
  }, [lenis, isHome, menu]);

  const href = (p: string) => `/${locale}${p ? '/' + p : ''}`;
  const langHref = `/${other(locale)}${rest ? '/' + rest : ''}`;
  const arm = (k: string) => { if (!armed[k]) setArmed(a => ({ ...a, [k]: true })); };

  return (
    <>
      <header ref={ref} id="nav" className={`${s.nav} ${isHome ? s.w : ''}`}>
        <Link href={href('')} prefetch={false} className={s.logo} aria-label={locale === 'ar' ? 'دار العمران · راسم بدران' : 'Dar Al Omran · Rasem Badran'}>
          <Image className={s.l1} src={`/img/logo-g-${locale}.png`} alt="" width={locale === 'ar' ? 535 : 547} height={220} sizes="140px" priority={!isHome} />
          <Image className={s.l2} src={`/img/logo-w-${locale}.png`} alt="" width={locale === 'ar' ? 535 : 547} height={220} sizes="140px" priority={isHome} />
        </Link>
        <nav className={s.r} aria-label={locale === 'ar' ? 'الرئيسية' : 'Main'}>
          {NAV.map(n => {
            const on = act.key === n.key ? s.on : '';
            if (!isGroup(n)) return <Link key={n.key} href={href(n.path)} className={`${s.top} ${on}`} prefetch={false}>{n.label[locale]}</Link>;
            const solo = n.tabs.length < 2;
            const cur = pv[n.key] ?? 0;
            return (
              <div key={n.key} className={`${s.nd} ${solo ? s.solo : ''} ${shut === n.key ? s.shut : ''}`}
                onPointerEnter={() => arm(n.key)} onFocus={() => arm(n.key)} onPointerLeave={() => shut === n.key && setShut('')}>
                <Link href={href(n.path)} className={on} prefetch={false}>{n.label[locale]}</Link>
                {!solo && (
                  <div className={s.dd}>
                    <div className={s.ddIn}>
                      <div className={s.ddL}>
                        <small>{n.group[locale]}</small>
                        {n.tabs.map((t, i) => (
                          <Link key={t.path} href={href(t.path)} prefetch={false} className={act.tab === t.path ? s.on : ''}
                            onPointerEnter={() => setPv(p => ({ ...p, [n.key]: i }))}
                            onClick={e => { setShut(n.key); (e.currentTarget as HTMLElement).blur(); }}>{t.label[locale]}</Link>
                        ))}
                      </div>
                      <div className={s.ddP} aria-hidden>
                        {armed[n.key] && n.tabs.map((t, i) => (
                          <Image key={t.path} src={t.img} alt="" fill sizes="200px" quality={70}
                            className={`${i === cur ? s.pvOn : ''} ${t.img.includes('dao-leadership') ? s.top22 : ''}`} />
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
          <Link href={langHref} prefetch={false} className={s.ar} hrefLang={other(locale)} title={locale === 'ar' ? 'English' : 'العربية'}>{locale === 'ar' ? 'EN' : 'ع'}</Link>
          <button type="button" className={s.mbtn} onClick={() => setMenu(true)} aria-expanded={menu} aria-controls="site-menu">
            <span>{locale === 'ar' ? 'القائمة' : 'Menu'}</span><span className={s.bars}><i /><i /></span>
          </button>
        </nav>
      </header>
      <Menu locale={locale} open={menu} onClose={() => setMenu(false)} activeKey={act.key} current={rest} />
    </>
  );
}
