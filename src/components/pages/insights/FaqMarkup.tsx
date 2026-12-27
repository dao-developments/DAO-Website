/* FAQ: the old site's questions in its order, on the ivory list page (hero as News and Awards). The first is open.
   The photos crossfade in InsightsMotion (kind "faq"); styles in src/styles/faq.css. */
import type { Locale } from '@/lib/i18n';
import { getFaq } from '@/lib/faq';
import FocusImage from '@/components/ui/FocusImage';
import { Credit } from '@/components/ui/CreditLink';

export default function FaqMarkup({ l }: { l: Locale }) {
  const faq = getFaq();
  return (
    <>
      <section className="in-hero"><div>
        <h1 className="so-h1" dangerouslySetInnerHTML={{ __html: faq.heading[l] }} />
        <p className="so-intro">{faq.intro[l]}</p>
      </div></section>
      <section className="fq">
        <div className="fq-l">
          {faq.items.map((x, k) => (
            <details key={k} className="fq-i" open={k === 0} data-p={x.photo}>
              <summary><span className="n" aria-hidden>{String(k + 1).padStart(2, '0')}</span><h2>{x.q[l]}</h2><i aria-hidden /></summary>
              <p className="fq-a">{x.a[l]}</p>
            </details>
          ))}
        </div>
        <div className="fq-p">
          {Object.entries(faq.photos).map(([key, p], k) => (
            <figure key={key} data-k={key} className={k ? undefined : 'on'}>
              <div className="im"><FocusImage src={p.src} alt={p.credit[l]} sizes="(max-width: 900px) 100vw, 34vw" /></div>
              <figcaption><Credit en={p.credit.en} text={p.credit[l]} l={l} /></figcaption>
            </figure>
          ))}
        </div>
      </section>
    </>
  );
}
