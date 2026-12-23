/* 2. Rasem Badran: a copy of the prototype's #rb (reference/index.html, app.js "2. Rasem Badran").
   The Grand Mosque used to rise in his place; since 20 Dec (client) it is its own section before Honours (GrandMosque.tsx).
   Server-rendered markup; all motion lives in RasemMotion (one useGSAP scope). */
import { tx } from '@/lib/cms';
import { sized } from '@/lib/cms/photo';
import { t, type Locale } from '@/lib/i18n';
import type { Home } from '@/lib/content';
import Link from 'next/link';
import Html from '@/components/ui/Html';
import RasemMotion from './RasemMotion';
import s from './Rasem.module.css';

export default function Rasem({ r, l }: { r: Home['rasem']; l: Locale }) {
  const lines = t(r.name, l).split(/<br\s*\/?>/i);
  return (
    <RasemMotion className={s.rb} id="rasem" label={tx('Dr. Rasem Badran', 'د. راسم بدران', l)}>
      <div className={s.dk} data-rb-dk aria-hidden />
      {/* the Grand Mosque drawn as a sketch behind him; RasemMotion loads /img/gm-hq.svg into it */}
      <div className={s.sk} data-sk aria-hidden />
      {/* cut-out portrait, large on the right and fading into the ground; it arrives as on his own page (reference #lpRB):
          it opens from the bottom and settles from a zoom. Cropped above the shirt and made once from the client's PNG
          as WebP q90 with transparency (public/img/rasem/rasem-bw-<width>.webp), so it skips the image server. */}
      <div className={s.ph} data-ph>
        <div className={s.fr}>
          <div className={s.clip} data-ph-clip>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={sized(r.portrait, 900)} srcSet={[600, 900, 1125].map(w => `${sized(r.portrait, w)} ${w}w`).join(', ')}
              sizes="(max-width: 900px) 56vh, 88vh" width={1125} height={1130} loading="lazy" decoding="async"
              alt={tx('Dr. Rasem Badran', 'د. راسم بدران', l)} className={s.phImg} data-ph-img />
          </div>
        </div>
      </div>
      <div className={s.in} data-in>
        <p className={s.lbl} data-up>{t(r.label, l)}</p>
        <h2 className={s.name}>
          {lines.map((ln, i) => <span key={i} className={s.ln}><span data-ln dangerouslySetInnerHTML={{ __html: ln }} /></span>)}
        </h2>
        <p className={s.st} data-up>{t(r.tagline, l)}</p>
        <p className={s.p} data-up>{t(r.body, l)}</p>
        <Html as="ul" html={t(r.milestonesHtml, l).replace(/<li>/g, '<li data-up>')} className={s.c} />
        {/* to the School of Thought page (client, 16 Dec; replaces the "His story" link) */}
        <Link href={`/${l}/school-of-thought`} prefetch={false} className={s.a} data-up>{t(r.link, l)}<i aria-hidden /></Link>
      </div>
    </RasemMotion>
  );
}
