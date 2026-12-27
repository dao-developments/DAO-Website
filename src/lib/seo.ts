/* Search engine helpers: the site's address, each page's canonical and language links, and structured data. */
import type { Locale } from './i18n';
import { cms, tx } from './cms';

export const SITE = 'https://www.dao-badran.com';

/** canonical, hreflang en/ar and x-default (English) for a path such as '' or '/about'; `only` when one language exists */
export const alt = (l: Locale, path: string, only?: Locale) => ({
  canonical: `/${l}${path}`,
  languages: only ? { [only]: `/${only}${path}` } : { en: `/en${path}`, ar: `/ar${path}`, 'x-default': `/en${path}` },
});

/* ---- structured data (schema.org), carried over from the old site's Yoast markup (Rich Results test, 16 Dec 2026)
   with the address, phone and opening hours Google flagged as missing ---- */
const ORG = `${SITE}/#organization`;
type Office = { id: string; name: string; street: string; city: string; region?: string; zip: string; co: string; tel: string; fax?: string; email: string; geo: number[]; days: string[]; hours: string[] };
export type Company = { name: string; alternateNames: string[]; legalName: string; founded: string; founder: string; founderLinks: string[]; description: Record<Locale, string>; knowsAbout: string[]; countries: string[]; region?: string; priceRange: string; links: string[]; offices: Office[]; llms: string };
/* content/company.json, or "Company details for Google and AI" in the editor */
const company = () => cms().company as Company;
const same = (s: string) => tx(s, s, 'en');
const office = (o: Office) => ({
  '@type': 'ProfessionalService', '@id': `${SITE}/#office-${o.id}`, name: `${company().name}, ${o.city}`, legalName: o.name,
  parentOrganization: { '@id': ORG }, url: `${SITE}/en/contact`, image: `${SITE}/img/logo-g-en.png`, priceRange: company().priceRange,
  address: { '@type': 'PostalAddress', streetAddress: o.street, addressLocality: o.city, ...(o.region ? { addressRegion: o.region } : {}), postalCode: o.zip, addressCountry: o.co },
  geo: { '@type': 'GeoCoordinates', latitude: o.geo[0], longitude: o.geo[1] }, telephone: same(o.tel), ...(o.fax ? { faxNumber: same(o.fax) } : {}), email: same(o.email),
  openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: o.days, opens: o.hours[0], closes: o.hours[1] }],
});

/** the company, its website and its three offices: on the home page */
export const orgLD = (l: Locale) => { const c = company(), o = c.offices; return {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': ['Organization', 'ProfessionalService'], '@id': ORG, name: c.name, alternateName: c.alternateNames,
      legalName: c.legalName, url: `${SITE}/`, logo: { '@type': 'ImageObject', url: `${SITE}/img/logo-g-en.png`, width: 547, height: 220 },
      image: `${SITE}/img/logo-g-en.png`, description: tx(c.description.en, c.description.ar, l),
      foundingDate: c.founded, founder: { '@type': 'Person', name: c.founder, url: `${SITE}/en/rasem-badran`, sameAs: c.founderLinks },
      knowsAbout: c.knowsAbout,
      areaServed: [...c.countries.map(name => ({ '@type': 'Country', name })), ...(c.region ? [{ '@type': 'Place', name: c.region }] : [])],
      ...(o[0] ? { address: office(o[0]).address, telephone: o[0].tel, email: o[0].email } : {}), priceRange: c.priceRange,
      sameAs: c.links.map(same), subOrganization: o.map(o => ({ '@id': `${SITE}/#office-${o.id}` })) },
    { '@type': 'WebSite', '@id': `${SITE}/#website`, url: `${SITE}/`, name: c.name, alternateName: c.alternateNames[0], publisher: { '@id': ORG }, inLanguage: ['en', 'ar'] },
    ...o.map(office),
  ],
}; };

/** the three offices: on the Contact page */
export const officesLD = () => ({ '@context': 'https://schema.org', '@graph': company().offices.map(office) });

const abs = (p?: string) => (!p ? undefined : p.startsWith('http') ? p : `${SITE}${p.startsWith('/') ? '' : '/'}${p}`);
const plain = (h?: string) => (h || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

/** a project page: the work, by DAO */
export const projectLD = (l: Locale, p: { s: string; img?: string[]; f?: Record<string, string>; d?: string[] }, name: string) => ({
  '@context': 'https://schema.org', '@type': 'CreativeWork', additionalType: 'https://schema.org/Project', name, url: `${SITE}/${l}/work/${p.s}`,
  ...(l === 'en' && p.d?.[0] ? { description: p.d[0] } : {}), ...(p.img?.length ? { image: p.img.slice(0, 3).map(abs) } : {}),
  creator: { '@id': ORG }, author: { '@id': ORG }, inLanguage: l,
  ...(p.f?.Location ? { locationCreated: { '@type': 'Place', name: p.f.Location } } : {}),
  ...(p.f?.Year ? { dateCreated: p.f.Year.match(/\d{4}/)?.[0] } : {}),
});

/** a News story or a blog essay */
export const articleLD = (l: Locale, x: { s: string; d: string; t: string; x: string; i?: string; k: 'news' | 'blog' }) => ({
  '@context': 'https://schema.org', '@type': x.k === 'news' ? 'NewsArticle' : 'BlogPosting', headline: x.t.slice(0, 110), url: `${SITE}/${l}/post/${x.s}`,
  datePublished: x.d, ...(x.x ? { description: plain(x.x).slice(0, 300) } : {}), ...(x.i ? { image: abs(x.i) } : {}),
  author: { '@id': ORG, '@type': 'Organization', name: 'Dar Al Omran - Rasem Badran', url: `${SITE}/` }, publisher: { '@id': ORG }, inLanguage: l,
});

/** a job: Google for Jobs (date posted, place, employer) */
export const jobLD = (l: Locale, j: { s: string; d: string; t: string; city: string; co: string; h: string }) => ({
  '@context': 'https://schema.org', '@type': 'JobPosting', title: j.t, description: j.h, datePosted: j.d, url: `${SITE}/${l}/careers/${j.s}`,
  hiringOrganization: { '@type': 'Organization', name: 'Dar Al Omran - Rasem Badran', sameAs: `${SITE}/`, logo: `${SITE}/img/logo-g-en.png` },
  jobLocation: { '@type': 'Place', address: { '@type': 'PostalAddress', addressLocality: j.city, addressCountry: ({ Jordan: 'JO', 'Saudi Arabia': 'SA', Iraq: 'IQ' } as Record<string, string>)[j.co] || j.co } },
});
