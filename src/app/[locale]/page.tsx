import { Fragment, type ReactNode } from 'react';
import { cms, loadCms } from '@/lib/cms';
import JsonLd from '@/components/ui/JsonLd';
import { orgLD, alt } from '@/lib/seo';
import { oldMeta } from '@/lib/meta';
import type { Metadata } from 'next';
/* Home: the sections in page order. Each section owns its layout and (later) its motion; see docs/MOTION-SPEC.md. */
import { isLocale, type Locale } from '@/lib/i18n';
import { getHome } from '@/lib/content';
import LayoutSwitch from '@/components/motion/LayoutSwitch';
import Hero from '@/components/home/Hero';
import Rasem from '@/components/home/Rasem';
import GrandMosque from '@/components/home/GrandMosque';
import Disciplines from '@/components/home/Disciplines';
import Honours from '@/components/home/Honours';
import Standards from '@/components/home/Standards';
import Offices from '@/components/home/Offices';
import Footer from '@/components/site/Footer';
import WalkthroughHost from '@/components/walkthrough/WalkthroughHost';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  await loadCms();
  const { locale } = await params;
  const l = (isLocale(locale) ? locale : 'en') as Locale;
  return { alternates: alt(l, ''), ...oldMeta(l, '') };
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  await loadCms();
  const { locale } = await params;
  const l = (isLocale(locale) ? locale : 'en') as Locale;
  const c = getHome();
  /* the order is the editor's (Home page: move sections); the offices always end the page */
  const S: Record<string, ReactNode> = {
    rasem: <Rasem r={c.rasem} l={l} />,
    disciplines: <Disciplines c={c.disciplines} l={l} />,
    grandMosque: <GrandMosque g={c.grandMosque} l={l} />,
    honours: <Honours c={c.honours} l={l} />,
    standards: <Standards c={c.standards} l={l} />,
    /* the footer is the last layer of Offices: the circle from Riyadh opens onto it */
    offices: <Offices c={c.offices} l={l} footer={<Footer c={c.footer} l={l} />} />,
  };
  return (
    <>
      <JsonLd data={orgLD(l)} />
      <main>
        <Hero c={c.hero} l={l} />
        <LayoutSwitch>
        {cms().sections.map(k => <Fragment key={k}>{S[k]}</Fragment>)}
        </LayoutSwitch>
      </main>
      {/* the walkthrough: a layer opened by the Grand Mosque button (and Honours), its code loaded only then */}
      <WalkthroughHost w={c.walkthrough} l={l} />
    </>
  );
}
