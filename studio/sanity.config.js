import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { presentationTool } from 'sanity/presentation';
import { buildLegacyTheme } from 'sanity';
import { DocumentsIcon, EditIcon } from '@sanity/icons';
import { Logo } from './parts/Logo.jsx';
import { Panel } from './parts/Panel.jsx';
import { Refresh } from './parts/Refresh.jsx';
import { schemaTypes, SECTORS } from './schema/index.js';
import { PreviewAr, PreviewEn, SINGLE, SITE, pageOf, publishKeepingLinks } from './preview.js';
const PAGES = [['home', 'Home page'], ['fixed-home', 'Home page: small labels'], ['fixed-about', 'About: Who we are'], ['fixed-leadership', 'About: Leadership'], ['fixed-school-of-thought', 'About: School of Thought'], ['fixed-people', 'People page'], ['fixed-expertise', 'Expertise page'], ['services', 'Expertise: the services'], ['fixed-awards', 'Awards page'], ['fixed-work', 'Our Work page'], ['fixed-work-page', 'Project pages: labels and buttons'], ['fixed-journal', 'News page and articles'], ['fixed-blogs', 'Blogs page'], ['fixed-publications', 'Publications page'], ['fixed-careers', 'Careers page and job form'], ['fixed-contact', 'Contact page'], ['fixed-site', 'Header, menu and footer']];
const structure = S => S.list().title('Website').items([
  S.listItem().title('Projects').child(S.list().title('Projects').items([
    S.listItem().title('All projects').child(S.documentTypeList('project').title('All projects').defaultOrdering([{ field: 'nameEn', direction: 'asc' }])),
    S.divider(),
    ...SECTORS.map(({ title, value }) => S.listItem().id(value).title(title).child(S.documentList().title(title).schemaType('project').filter('_type == "project" && $s in sectors').params({ s: value }).defaultOrdering([{ field: 'nameEn', direction: 'asc' }]))),
  ])),
  S.listItem().title('Awards').child(S.documentTypeList('award').title('Awards').defaultOrdering([{ field: 'year', direction: 'desc' }])),
  S.listItem().title('People').child(S.documentTypeList('person').title('People').defaultOrdering([{ field: 'nameEn', direction: 'asc' }])),
  ...[['news', 'News'], ['blog', 'Blogs']].map(([k, title]) => S.listItem().id(k).title(title).child(S.documentList().title(title).schemaType('post').filter('_type == "post" && kind == $k').params({ k }).defaultOrdering([{ field: 'date', direction: 'desc' }]))),
  S.listItem().title('Our Clients').child(S.documentTypeList('client').title('Our Clients').defaultOrdering([{ field: 'nameEn', direction: 'asc' }])),
  S.listItem().title('Publications').child(S.documentTypeList('book').title('Publications')),
  S.listItem().title('Careers').child(S.documentTypeList('job').title('Careers')),
  S.listItem().title('FAQ').child(S.document().schemaType('faq').documentId('faq').title('FAQ')),
  S.listItem().id('orders').title('Order of the lists').child(S.list().id('orders').title('Order of the lists').items([['project', 'Projects'], ['award', 'Awards'], ['person', 'People'], ['client', 'Our Clients'], ['book', 'Publications']].map(([t, n]) => S.listItem().id('order-' + t).title(n).child(S.document().schemaType('ordering').documentId('order-' + t).title('Order: ' + n))))),
  S.divider(),
  S.listItem().id('settings').title('Google and sharing, page by page').child(S.documentTypeList('page').title('Pages')),
  S.listItem().title('Company details for Google and AI').child(S.document().schemaType('company').documentId('company').title('Company details for Google and AI')),
  S.listItem().id('pages').title('Page texts and photos').child(S.list().id('pages').title('Page texts and photos').items(PAGES.map(([id, title]) => S.listItem().id('copy-' + id).title(title).child(S.document().schemaType('pageCopy').documentId('copy-' + id).title(title))))),
]);
/* "/admin": the website itself, with the list of pages beside it. A click on a text or photo opens its box. */
const website = presentationTool({
  name: 'website', title: 'Website', icon: EditIcon,
  previewUrl: { initial: SITE + '/en', previewMode: { enable: '/api/preview' } },
  allowOrigins: [SITE],
  components: { unstable_navigator: { component: Panel, minWidth: 250, maxWidth: 340 } },
  resolve: {
    mainDocuments: [{ route: '/:l/work/:slug', filter: '_type == "project" && slug.current == $slug' }, { route: '/:l/post/:slug', filter: '_type == "post" && slug.current == $slug && language == $l' }, { route: '/:l/careers/:slug', filter: '_type == "job" && slug.current == $slug' }, { route: '/:l/faq', type: 'faq' }],
    locations: Object.fromEntries(['project', 'post', 'job', 'award', 'person', 'client', 'book', 'faq'].map(type => [type, { select: { slug: 'slug', language: 'language', name: 'nameEn', title: 'title', titleEn: 'titleEn' }, resolve: d => { const p = pageOf(type, type, d); if (p === undefined) return { message: 'Give it a page address to see it on the website.', tone: 'caution' }; const t = d?.name || d?.titleEn || d?.title || 'Page'; return { locations: (type === 'post' ? [d.language || 'en'] : ['en', 'ar']).map(l => ({ title: `${t} (${l === 'ar' ? 'Arabic' : 'English'})`, href: `/${l}/${p}` })) }; } }])),
  },
});
const theme = buildLegacyTheme({ '--black': '#231d14', '--white': '#fff', '--gray': '#565656', '--gray-base': '#565656', '--component-bg': '#fff', '--component-text-color': '#231d14', '--brand-primary': '#c96f00', '--default-button-color': '#565656', '--default-button-primary-color': '#c96f00', '--default-button-success-color': '#3d7a3d', '--default-button-warning-color': '#c96f00', '--default-button-danger-color': '#b3261e', '--state-info-color': '#c96f00', '--state-success-color': '#3d7a3d', '--state-warning-color': '#c96f00', '--state-danger-color': '#b3261e', '--main-navigation-color': '#231d14', '--main-navigation-color--inverted': '#f5f0e9', '--focus-color': '#e98700' });
export default defineConfig({
  name: 'default', title: 'DAO website', icon: Logo, theme, ...(process.env.SANITY_STUDIO_BASEPATH ? { basePath: process.env.SANITY_STUDIO_BASEPATH } : {}), projectId: process.env.SANITY_STUDIO_PROJECT_ID || '46ozft7i', dataset: 'production',
  plugins: [website, structureTool({ title: 'All content', icon: DocumentsIcon, structure })],
  /* only what an editor of this website needs */
  scheduledPublishing: { enabled: false }, scheduledDrafts: { enabled: false }, releases: { enabled: false }, tasks: { enabled: false }, announcements: { enabled: false },
  studio: { components: { layout: Refresh } },
  schema: { types: schemaTypes, templates: t => t.filter(x => !SINGLE.includes(x.schemaType)) },
  document: { comments: { enabled: false }, newDocumentOptions: p => p.filter(x => !SINGLE.includes(x.templateId)), actions: (a, c) => {
    const own = a.filter(x => !SINGLE.includes(c.schemaType) || !['delete', 'duplicate', 'unpublish'].includes(x.action)).map(x => (x.action === 'publish' ? Object.assign(publishKeepingLinks(x), { action: 'publish' }) : x));
    return [...own.slice(0, 1), PreviewEn, PreviewAr, ...own.slice(1)];
  } },
});
