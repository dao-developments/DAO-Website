import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { schemaTypes, SECTORS } from './schema/index.js';
import { PreviewAr, PreviewEn, publishAndRefresh } from './preview.js';
const PAGES = [['home', 'Home page'], ['fixed-home', 'Home page: small labels'], ['fixed-about', 'About: Who we are'], ['fixed-leadership', 'About: Leadership'], ['fixed-school-of-thought', 'About: School of Thought'], ['fixed-people', 'People page'], ['fixed-expertise', 'Expertise page'], ['services', 'Expertise: the services'], ['fixed-awards', 'Awards page'], ['fixed-work', 'Our Work page'], ['fixed-work-page', 'Project pages: labels and buttons'], ['fixed-journal', 'News page and articles'], ['fixed-blogs', 'Blogs page'], ['fixed-publications', 'Publications page'], ['fixed-careers', 'Careers page and job form'], ['fixed-contact', 'Contact page'], ['fixed-site', 'Header, menu and footer'], ['seo', 'Search titles and descriptions']];
const structure = S => S.list().title('Website').items([
  S.listItem().title('Projects').child(S.list().title('Projects').items([
    S.listItem().title('All projects').child(S.documentTypeList('project').title('All projects').defaultOrdering([{ field: 'order', direction: 'asc' }])),
    S.divider(),
    ...SECTORS.map(({ title, value }) => S.listItem().id(value).title(title).child(S.documentList().title(title).schemaType('project').filter('_type == "project" && $s in sectors').params({ s: value }).defaultOrdering([{ field: 'order', direction: 'asc' }]))),
  ])),
  S.listItem().title('Awards').child(S.documentTypeList('award').title('Awards').defaultOrdering([{ field: 'year', direction: 'desc' }])),
  S.listItem().title('People').child(S.documentTypeList('person').title('People').defaultOrdering([{ field: 'order', direction: 'asc' }])),
  ...[['news', 'News'], ['blog', 'Blogs']].map(([k, title]) => S.listItem().id(k).title(title).child(S.documentList().title(title).schemaType('post').filter('_type == "post" && kind == $k').params({ k }).defaultOrdering([{ field: 'date', direction: 'desc' }]))),
  S.listItem().title('Our Clients').child(S.documentTypeList('client').title('Our Clients').defaultOrdering([{ field: 'order', direction: 'asc' }])),
  S.listItem().title('Publications').child(S.documentTypeList('book').title('Publications')),
  S.listItem().title('Careers').child(S.documentTypeList('job').title('Careers')),
  S.divider(),
  S.listItem().id('pages').title('Page texts and photos').child(S.list().id('pages').title('Page texts and photos').items(PAGES.map(([id, title]) => S.listItem().id('copy-' + id).title(title).child(S.document().schemaType('pageCopy').documentId('copy-' + id).title(title))))),
]);
export default defineConfig({
  name: 'default', title: 'DAO website', projectId: process.env.SANITY_STUDIO_PROJECT_ID || '46ozft7i', dataset: 'production',
  plugins: [structureTool({ title: 'Content', structure })],
  schema: { types: schemaTypes, templates: t => t.filter(x => x.schemaType !== 'pageCopy') },
  document: { actions: (a, c) => {
    const own = a.filter(x => c.schemaType !== 'pageCopy' || !['delete', 'duplicate', 'unpublish'].includes(x.action)).map(x => (x.action === 'publish' ? Object.assign(publishAndRefresh(x), { action: 'publish' }) : x));
    return [...own.slice(0, 1), PreviewEn, PreviewAr, ...own.slice(1)];
  } },
});
