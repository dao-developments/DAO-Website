/* Photo credits name DAO projects ("Royal Art Museum · Riyadh"). Client, 17 Dec: pressing a project's name anywhere
   opens that project's page, with no underline. The credits use their own short names, so they are matched here by
   hand to the project pages (content/work.json slugs). A credit that is not a project (an award, a ceremony) has no link. */
import type { Locale } from './i18n';

const SLUG: Record<string, string> = {
  'royal art museum': 'royal-art-museum',
  'wadi safar experience center': 'wadi-safar-experience-center',
  'al-balad boutique hotels': 'al-balad-boutique-hotels',
  'king abdul aziz mosque': 'king-abdul-aziz-mosque',
  'the grand mosque': 'the-grand-mosque-riyadh',
  'the grand mosque, qasr al hukm district': 'the-grand-mosque-riyadh',
  'qasr al hokm district': 'justice-palace-district',
  'qasr al-hokm': 'justice-palace-district',
  'al waha & salah eldeen': 'al-waha',
  'sudais villa': 'sudais-villa',
  'the justice palace': 'the-justice-palace',
  'justice palace, qasr al hukm district': 'the-justice-palace',
  'amman city hall': 'amman-city-hall',
  'king abdulaziz historical centre': 'king-abdulaziz-historical-center',
  'king abdulaziz historical center': 'king-abdulaziz-historical-center',
  'darat al-malik abdulaziz': 'king-abdulaziz-historical-center',
  'khorfakkan amphitheatre': 'khorfakkan-ampitheater',
  'ministry of culture': 'ministry-of-culture',
  'dirriyah governorate': 'dirriyah-governorate',
  'al rajhi mosque': 'al-rajhi-mosque',
};

/* the project page for a credit, from its English wording (the part before " · "), or undefined */
export function creditHref(en: string, l: Locale): string | undefined {
  const name = (en.match(/<b>(.*?)<\/b>/)?.[1] ?? en).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').split(' · ')[0].trim().toLowerCase();
  const slug = SLUG[name];
  return slug ? `/${l}/work/${slug}` : undefined;
}
