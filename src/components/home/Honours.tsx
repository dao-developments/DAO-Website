/* 7. Honours, "Five decades of recognition.": a copy of the prototype's #hon3 (reference/index.html, app.js "6. five decades").
   The building behind each honour on the left with a feathered edge and its credit; on the right the year rolls in whole
   digits from honour to honour, and the honour's words rise in line by line. Scroll-driven only, no auto-play.
   Server-rendered markup; all motion lives in HonoursMotion (one useGSAP scope). */
import { t, type Locale } from '@/lib/i18n';
import type { Home } from '@/lib/content';
import Html from '@/components/ui/Html';
import FocusImage from '@/components/ui/FocusImage';
import Link from 'next/link';
import Chevron from '@/components/ui/Chevron';
import HonoursMotion from './HonoursMotion';
import CreditLink from '@/components/ui/CreditLink';
import s from './Honours.module.css';
import SZ from '../../../content/hon-sizes.json';

const hs = (src: string) => (SZ as Record<string, number[]>)[src.replace(/^\//, '')];

const pad = (n: number) => String(n).padStart(2, '0');
/* the honour's name in lines of about 15 letters, whole words only (as the prototype) */
const lines = (txt: string) => txt.split(' ').reduce<string[]>((r, w) => { if (!r.length || r[r.length - 1].length > 14) r.push(w); else r[r.length - 1] += ' ' + w; return r; }, []);

const fit = (h: object) => ('fit' in h ? h.fit : undefined);

export default function Honours({ c, l }: { c: Home['honours']; l: Locale }) {
  const n = c.items.length;
  return (
    <HonoursMotion className={s.hon} id="honours" label={t(c.label, l)} years={c.items.map(h => +h.year)}>
      <div className={s.dk} data-dk aria-hidden />
      <div className={s.ph} data-ph>
        <div className={s.bg}>
          {c.items.map((h, i) => (
            <div key={i} data-bg>
              {/* a photo fills the half; Dr. Badran's portrait stands at the foot; an award graphic sits centred at no more than its own size */}
              {fit(h) === 'poster'
                /* a tall award graphic (WA100, ENR rankings): whole, centred, never cut */
                ? <div className={s.poster} style={{ aspectRatio: `${hs(h.image)?.[0] ?? 4} / ${hs(h.image)?.[1] ?? 5}` }}><FocusImage src={h.image} alt="" sizes="(max-width: 900px) 60vw, 34vw" widths={[828, 1440, 2048]} style={{ objectFit: 'contain' }} /></div>
                /* a ceremony photo shown whole, centred with room around it, so no one is cut at the edge (client, 17 Dec: the IAA prize) */
                : fit(h) === 'framed'
                ? <div className={s.framed} style={{ aspectRatio: `${hs(h.image)?.[0] ?? 4} / ${hs(h.image)?.[1] ?? 3}` }}><FocusImage src={h.image} alt="" sizes="(max-width: 900px) 80vw, 40vw" widths={[828, 1440, 2048]} /></div>
                : fit(h) === 'badge' || fit(h) === 'banners' || fit(h) === 'small'
                ? <div className={s[fit(h) as 'badge' | 'banners' | 'small']}><FocusImage src={h.image} alt="" sizes="620px" unoptimized style={{ objectFit: 'contain' }} /></div>
                : h.image.startsWith('/img/hon/')
                  /* the client's honour photos come in sized copies (scripts/make-honours-images.mjs) */
                  ? <FocusImage src={h.image} alt="" sizes="(max-width: 900px) 100vw, 50vw" widths={[828, 1440, 2048, 2880]} />
                  : <FocusImage src={h.image} alt="" sizes="(max-width: 900px) 100vw, 50vw" unoptimized
                    style={fit(h) === 'portrait' ? { objectFit: 'contain', objectPosition: '50% 100%' } : undefined} />}
            </div>
          ))}
        </div>
        <div className={s.crw} data-crw>
          {c.items.map((h, i) => {
            const [name, ...rest] = t(h.credit, l).split(' · ');
            const city = rest.join(' · ').trim();
            return <span key={i} className={s.cr} data-cr><b><CreditLink en={h.credit.en} l={l}>{name}</CreditLink></b>{city && <span>{city}</span>}</span>;
          })}
        </div>
      </div>
      <div className={s.pn} data-pn>
        <div className={s.top} data-top>
          <p className={s.lbl}>{t(c.label, l)}</p>
          <Html as="h2" html={t(c.title, l)} className={s.h} />
          <span className={s.ix} data-ix>01 / {pad(n)}</span>
        </div>
        <div className={s.yr} aria-hidden>
          {[0, 1, 2, 3].map(k => <span key={k} className={s.dg}><span data-dg>{'01234567890'.split('').map((d, j) => <b key={j}>{d}</b>)}</span></span>)}
        </div>
        <div className={s.aw}>
          {c.items.map((h, i) => (
            <div key={i} data-aw>
              {t(h.for, l) && <span className={s.k}><span className={s.ln}><span data-ln>{t(h.for, l)}</span></span></span>}
              <h3>{lines(t(h.title, l)).map((x, j) => <span key={j} className={s.ln}><span data-ln>{x}</span></span>)}</h3>
              <p>{t(h.body, l)}</p>
            </div>
          ))}
        </div>
        <div className={s.tl}>
          <div className={s.tk}>
            {c.items.map((h, i) => <button key={i} type="button" data-tk aria-label={`${h.year} · ${t(h.title, l)}`}>{h.year}</button>)}
          </div>
          <div className={s.pr}><i data-pr /></div>
        </div>
        {/* the full list (the old site's Awards & Recognition page), 16 Dec 2026 */}
        <Link href={`/${l}/awards`} prefetch={false} className={s.all}>{l === 'ar' ? 'جميع الجوائز' : 'View all awards'}<Chevron /></Link>
      </div>
    </HonoursMotion>
  );
}
