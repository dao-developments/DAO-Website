/* People (prototype view "people"). */
import { loadCms, tx } from '@/lib/cms';
import { alt, pageMeta } from '@/lib/seo';
import { oldMeta } from '@/lib/meta';
import type { Metadata } from 'next';
import { isLocale, type Locale } from '@/lib/i18n';
import { getHome } from '@/lib/content';
import Footer from '@/components/site/Footer';
import PeopleMotion from '@/components/pages/people/PeopleMotion';
import PeopleMarkup, { people } from '@/components/pages/people/PeopleMarkup';
import s from '@/components/pages/people/People.module.css';
import base from '@/components/pages/Base.module.css';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  await loadCms();
  const { locale } = await params;
  return { title: tx('People', 'فريقنا', locale as Locale), alternates: alt(locale as Locale, '/people'), ...pageMeta(locale as Locale, '/people'), ...oldMeta(locale as Locale, '/people') };
}

export default async function PeoplePage({ params }: { params: Promise<{ locale: string }> }) {
  await loadCms();
  const { locale } = await params;
  const l = (isLocale(locale) ? locale : 'en') as Locale;
  return (
    <>
      <PeopleMotion className={`${base.v} ${s.v}`} people={people(l)}><PeopleMarkup l={l} /></PeopleMotion>
      <Footer c={getHome().footer} l={l} compact />
    </>
  );
}
