/* Awards & Recognition: the ivory list page, in the News page's form (hero, then the years down the side). */
import { tx } from '@/lib/cms';
import type { Locale } from '@/lib/i18n';

export default function AwardsMarkup({ l, intro, meta, body }: { l: Locale; intro: string; meta: string; body: string }) {
  const ar = l === 'ar';
  return (
    <>
<section className="in-hero"><div><div className="wb-lbl">{tx('About · Awards', 'من نحن · الجوائز', l)}</div><h1 className="so-h1" dangerouslySetInnerHTML={{ __html: tx('Awards & <em>Recognition</em>', 'الجوائز <em>والتقدير</em>', l) }} /><p className="so-intro aw-in">{intro}</p><div className="in-meta" dangerouslySetInnerHTML={{ __html: meta }} /></div></section>
<div dangerouslySetInnerHTML={{ __html: body }} />
    </>
  );
}
