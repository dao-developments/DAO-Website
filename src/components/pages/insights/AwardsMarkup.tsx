/* Awards & Recognition: the ivory list page, in the News page's form (hero, then the years down the side). */
import type { Locale } from '@/lib/i18n';

export default function AwardsMarkup({ l, intro, meta, body }: { l: Locale; intro: string; meta: string; body: string }) {
  const ar = l === 'ar';
  return (
    <>
<section className="in-hero"><div><div className="wb-lbl">{ar ? 'من نحن · الجوائز' : 'About · Awards'}</div><h1 className="so-h1" dangerouslySetInnerHTML={{ __html: ar ? 'الجوائز <em>والتقدير</em>' : 'Awards & <em>Recognition</em>' }} /><p className="so-intro aw-in">{intro}</p><div className="in-meta" dangerouslySetInnerHTML={{ __html: meta }} /></div></section>
<div dangerouslySetInnerHTML={{ __html: body }} />
    </>
  );
}
