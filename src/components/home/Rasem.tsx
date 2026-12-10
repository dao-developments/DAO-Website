/* 2 + 3. Rasem Badran, then the Grand Mosque in his place: a copy of the prototype's #rb and #gmi (reference/index.html, app.js "2. Rasem Badran").
   One section, one pin: his page rests, fades into the warm ground, and the winning project comes up over it.
   Server-rendered markup; all motion lives in RasemMotion (one useGSAP scope). */
import Image from 'next/image';
import { t, type Locale } from '@/lib/i18n';
import type { Home } from '@/lib/content';
import Html from '@/components/ui/Html';
import FocusImage from '@/components/ui/FocusImage';
import RasemMotion from './RasemMotion';
import s from './Rasem.module.css';

export default function Rasem({ r, g, l }: { r: Home['rasem']; g: Home['grandMosque']; l: Locale }) {
  const lines = t(r.name, l).split(/<br\s*\/?>/i);
  return (
    <RasemMotion className={s.rb} id="rasem" label={l === 'ar' ? 'د. راسم بدران' : 'Dr. Rasem Badran'}>
      <div className={s.dk} data-rb-dk aria-hidden />
      {/* the Grand Mosque drawn as a sketch behind him; RasemMotion loads /img/gm-hq.svg into it */}
      <div className={s.sk} data-sk aria-hidden />
      <div className={s.ph} data-ph>
        <Image src={r.portrait} alt={l === 'ar' ? 'د. راسم بدران' : 'Dr. Rasem Badran'} width={1044} height={928}
          sizes="(max-width: 900px) 63vh, 99vh" quality={75} className={s.phImg} data-ph-img />
      </div>
      <div className={s.in} data-in>
        <p className={s.lbl} data-up>{t(r.label, l)}</p>
        <h2 className={s.name}>
          {lines.map((ln, i) => <span key={i} className={s.ln}><span data-ln dangerouslySetInnerHTML={{ __html: ln }} /></span>)}
        </h2>
        <p className={s.st} data-up>{t(r.tagline, l)}</p>
        <p className={s.p} data-up>{t(r.body, l)}</p>
        <Html as="ul" html={t(r.milestonesHtml, l).replace(/<li>/g, '<li data-up>')} className={s.c} />
        <a href={`/${l}/rasem-badran`} className={s.a} data-up>{t(r.link, l)}<i aria-hidden /></a>
      </div>

      {/* the winning project: lives inside his pin and fades up in his place */}
      <div className={s.gmi} id="grand-mosque" data-gmi>
        <div className={s.gdk} data-gmi-dk aria-hidden />
        <div className={s.gw}>
          <div className={s.gt} data-gt>
            <p className={s.glbl}>{t(g.label, l)}</p>
            <Html as="h2" html={t(g.title, l)} className={s.gh} />
            <p className={s.gp}>{t(g.body, l)}</p>
            <dl className={s.gf} data-gf>
              {g.facts.map(f => {
                const [a, b] = f.value.split(/(?<=\d)(?=[ –])/); // "30,000 m²" and "1984–92": the unit and the dash are set small, as in the prototype
                return <div key={f.value}><dt>{t(f.label, l)}</dt><dd>{b ? <>{a}{b.startsWith('–') ? <><small>–</small>{b.slice(1)}</> : <> <small>{b.trim()}</small></>}</> : a}</dd></div>;
              })}
            </dl>
            <div className={s.ga}>
              <button type="button" className={s.go} data-go>
                <span className={s.ring}><svg viewBox="0 0 60 60" aria-hidden><circle cx="30" cy="30" r="28.5" /></svg><i /></span>
                <span><b>{t(g.walkthroughCta, l)}</b><small>{t(g.walkthroughSub, l)}</small></span>
              </button>
              <button type="button" className={s.skip} data-skip><span>{t(g.skip, l)}</span><i aria-hidden /></button>
            </div>
          </div>
          <figure className={s.gph}>
            <div className={s.m}>
              <FocusImage src={g.image} alt={t(g.title, l).replace(/<[^>]+>/g, '')} sizes="(max-width: 900px) 100vw, 50vw" quality={75} data-gimg />
            </div>
            <figcaption data-gcap>{t(g.credit, l)}</figcaption>
          </figure>
        </div>
      </div>
    </RasemMotion>
  );
}
