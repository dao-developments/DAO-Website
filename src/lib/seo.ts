/* Search engine helpers: the site's address, each page's canonical and language links, and structured data. */
import type { Locale } from './i18n';
import { cms, tx } from './cms';

export const SITE = 'https://www.dao-badran.com';

/** canonical, hreflang en/ar and x-default (English) for a path such as '' or '/about'; `only` when one language exists */
export const alt = (l: Locale, path: string, only?: Locale) => ({
  canonical: `/${l}${path}`,
  languages: only ? { [only]: `/${only}${path}` } : { en: `/en${path}`, ar: `/ar${path}`, 'x-default': `/en${path}` },
});

type Meta = { title?: string; description?: string };
/** the old site's search title and description for a page (content/seo.json), where it had one in this language */
export const pageMeta = (l: Locale, path: string) => {
  const e = (cms().seo.pages as Record<string, Partial<Record<Locale, Meta>>>)[path]?.[l];
  return e ? { ...(e.title ? { title: { absolute: e.title } } : {}), ...(e.description ? { description: e.description } : {}) } : {};
};
/** the old site's description for a post or (English) project */
export const postDesc = (slug: string) => (cms().seo.posts as Record<string, string>)[slug];
export const workDesc = (l: Locale, slug: string) => (l === 'en' ? (cms().seo.work as Record<string, string>)[slug] : undefined);

/* ---- structured data (schema.org), carried over from the old site's Yoast markup (Rich Results test, 16 Dec 2026)
   with the address, phone and opening hours Google flagged as missing ---- */
const ORG = `${SITE}/#organization`;
const SAME = ['https://sa.linkedin.com/company/dar-al-omran-rasem-badran', 'https://www.instagram.com/dar_al_omran/', 'https://www.facebook.com/DARALOMRANJORDAN',
  'https://x.com/dar_al_omran', 'https://www.youtube.com/channel/UCfv9l3B1-o6wQOL8q9nKNpg'];
const WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'];
const OFFICES = [
  { id: 'riyadh', name: 'Dar Al Omran Engineering Consultancy', street: 'Abu Bakr Arrazi Street, Kattan Plaza, As Sulimaniyah', city: 'Riyadh', region: 'Riyadh', zip: '11482', co: 'SA',
    tel: '+966 11 465 2189', email: 'dao-saudia@daralomran.com.sa', geo: [24.6919124, 46.7022789], days: WEEK, hours: ['08:00', '17:00'] },
  { id: 'amman', name: 'Dar Al Omran Planning, Architecture, Engineering', street: 'Al-Baradah Street', city: 'Amman', zip: '11118', co: 'JO',
    tel: '+962 6 560 4200', fax: '+962 6 560 6606', email: 'dao-amman@dao-badran.com', geo: [31.9488041, 35.9020215], days: WEEK, hours: ['08:00', '17:00'] },
  { id: 'baghdad', name: 'Dar Al Omran Planning, Architecture, Engineering', street: '(18) 42 St., Karrada', city: 'Baghdad', zip: '10001', co: 'IQ',
    tel: '+962 6 560 4200', fax: '+962 6 560 6606', email: 'dao-amman@dao-badran.com', geo: [33.3029021, 44.4312577], days: [...WEEK, 'Friday', 'Saturday'], hours: ['09:00', '17:00'] },
];
const same = (s: string) => tx(s, s, 'en');
const office = (o: (typeof OFFICES)[number]) => ({
  '@type': 'ProfessionalService', '@id': `${SITE}/#office-${o.id}`, name: `Dar Al Omran - Rasem Badran, ${o.city}`, legalName: o.name,
  parentOrganization: { '@id': ORG }, url: `${SITE}/en/contact`, image: `${SITE}/img/logo-g-en.png`, priceRange: '$$$',
  address: { '@type': 'PostalAddress', streetAddress: o.street, addressLocality: o.city, ...(o.region ? { addressRegion: o.region } : {}), postalCode: o.zip, addressCountry: o.co },
  geo: { '@type': 'GeoCoordinates', latitude: o.geo[0], longitude: o.geo[1] }, telephone: same(o.tel), ...(o.fax ? { faxNumber: same(o.fax) } : {}), email: same(o.email),
  openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: o.days, opens: o.hours[0], closes: o.hours[1] }],
});

/** the company, its website and its three offices: on the home page */
export const orgLD = (l: Locale) => ({
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': ['Organization', 'ProfessionalService'], '@id': ORG, name: 'Dar Al Omran - Rasem Badran', alternateName: ['DAO-Badran', 'دار العمران - راسم بدران'],
      legalName: 'Dar Al Omran - Rasem Badran', url: `${SITE}/`, logo: { '@type': 'ImageObject', url: `${SITE}/img/logo-g-en.png`, width: 547, height: 220 },
      image: `${SITE}/img/logo-g-en.png`, description: tx('Dar Al Omran - Rasem Badran (DAO-Badran) is a group of multidisciplinary cities, buildings and infrastructure consultants.', 'دار العمران: عمارة وهندسة وتخطيط منذ 1979.', l),
      foundingDate: '1979', founder: { '@type': 'Person', name: 'Rasem Badran', url: `${SITE}/en/rasem-badran`, sameAs: ['https://en.wikipedia.org/wiki/Rasem_Badran', 'https://www.archnet.org/authorities/80'] },
      knowsAbout: ['Architecture', 'Urban Design', 'Urban Planning', 'Islamic Architecture', 'Landscape Architecture', 'Civil Engineering', 'Construction Supervision', 'Cultural Architecture', 'Office Design', 'Interior Design'],
      areaServed: [...['Saudi Arabia', 'Jordan', 'Iraq', 'United Arab Emirates'].map(name => ({ '@type': 'Country', name })), { '@type': 'Place', name: 'MENA Region' }],
      address: office(OFFICES[0]).address, telephone: OFFICES[0].tel, email: OFFICES[0].email, priceRange: '$$$',
      sameAs: SAME.map(same), subOrganization: OFFICES.map(o => ({ '@id': `${SITE}/#office-${o.id}` })) },
    { '@type': 'WebSite', '@id': `${SITE}/#website`, url: `${SITE}/`, name: 'Dar Al Omran - Rasem Badran', alternateName: 'DAO-Badran', publisher: { '@id': ORG }, inLanguage: ['en', 'ar'] },
    ...OFFICES.map(office),
  ],
});

/** the three offices: on the Contact page */
export const officesLD = () => ({ '@context': 'https://schema.org', '@graph': OFFICES.map(office) });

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
