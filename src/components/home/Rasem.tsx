/* 2 + 3. Rasem Badran, crossfading into the Grand Mosque inside ONE pinned stage. MOTION: MOTION-SPEC §2-3.
   Both panels live in this one component so the crossfade can never show two sections at once. */
import Image from 'next/image';
import { t, type Locale } from '@/lib/i18n';
import type { Home } from '@/lib/content';
import Html from '@/components/ui/Html';
import Chevron from '@/components/ui/Chevron';
import FocusImage from '@/components/ui/FocusImage';
import s from './Rasem.module.css';

export default function Rasem({ r, g, l }: { r: Home['rasem']; g: Home['grandMosque']; l: Locale }) {
  return (
    <section className={s.stage} id="rasem">
      <div className={s.rb}>
        <div className={s.in}>
          <p className="label">{t(r.label, l)}</p>
          <Html as="h2" html={t(r.name, l)} className={s.name} />
          <p className={s.tag}>{t(r.tagline, l)}</p>
          <p className={s.p}>{t(r.body, l)}</p>
          <Html as="ul" html={t(r.milestonesHtml, l)} className={s.ms} />
          <a href={`/${l}/rasem-badran`} className={s.lnk}>{t(r.link, l)}<Chevron /></a>
        </div>
        <div className={s.ph}><Image src={r.portrait} alt={l === 'ar' ? 'د. راسم بدران' : 'Dr. Rasem Badran'} width={1044} height={928} sizes="(max-width: 900px) 90vw, 45vw" /></div>
      </div>
      <div className={s.gm} id="grand-mosque">
        <div className={s.gt}>
          <p className="label">{t(g.label, l)}</p>
          <Html as="h2" html={t(g.title, l)} className="sectionTitle" />
          <p className={s.p}>{t(g.body, l)}</p>
          <dl className={s.facts}>{g.facts.map(f => <div key={f.value}><dt>{t(f.label, l)}</dt><dd>{f.value}</dd></div>)}</dl>
          {/* Behaviour (MOTION-SPEC §3): the first glides into the walkthrough overlay; the second glides to Disciplines */}
          <a href="#walkthrough" className={s.go}><b>{t(g.walkthroughCta, l)}</b><small>{t(g.walkthroughSub, l)}</small></a>
          <a href="#disciplines" className={s.skip}>{t(g.skip, l)}<Chevron dir="down" /></a>
        </div>
        <figure className={s.gp}>
          <FocusImage src={g.image} alt={t(g.title, l).replace(/<[^>]+>/g, '')} sizes="(max-width: 900px) 100vw, 50vw" />
          <figcaption>{t(g.credit, l)}</figcaption>
        </figure>
      </div>
    </section>
  );
}
