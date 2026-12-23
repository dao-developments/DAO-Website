import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { schemaTypes, SECTORS } from './schema/index.js';
const PAGES = [['home', 'Home page'], ['services', 'Expertise texts'], ['clients', 'Our Clients'], ['seo', 'Search titles and descriptions']];
const structure = S => S.list().title('Website').items([
  S.listItem().title('Projects').child(S.list().title('Projects').items([
    S.listItem().title('All projects').child(S.documentTypeList('project').title('All projects').defaultOrdering([{ field: 'order', direction: 'asc' }])),
    S.divider(),
    ...SECTORS.map(({ title, value }) => S.listItem().id(value).title(title).child(S.documentList().title(title).schemaType('project').filter('_type == "project" && $s in sectors').params({ s: value }).defaultOrdering([{ field: 'order', direction: 'asc' }]))),
  ])),
  S.listItem().title('Awards').child(S.documentTypeList('award').title('Awards').defaultOrdering([{ field: 'year', direction: 'desc' }])),
  S.listItem().title('People').child(S.documentTypeList('person').title('People').defaultOrdering([{ field: 'order', direction: 'asc' }])),
  ...[['news', 'News'], ['blog', 'Blogs']].map(([k, title]) => S.listItem().id(k).title(title).child(S.documentList().title(title).schemaType('post').filter('_type == "post" && kind == $k').params({ k }).defaultOrdering([{ field: 'date', direction: 'desc' }]))),
  S.listItem().title('Publications').child(S.documentTypeList('book').title('Publications')),
  S.listItem().title('Careers').child(S.documentTypeList('job').title('Careers')),
  S.divider(),
  ...PAGES.map(([id, title]) => S.listItem().id('copy-' + id).title(title).child(S.document().schemaType('pageCopy').documentId('copy-' + id).title(title))),
]);
export default defineConfig({
  name: 'default', title: 'DAO website', projectId: process.env.SANITY_STUDIO_PROJECT_ID || '46ozft7i', dataset: 'production', basePath: '/admin',
  plugins: [structureTool({ title: 'Content', structure })],
  schema: { types: schemaTypes, templates: t => t.filter(x => x.schemaType !== 'pageCopy') },
  document: { actions: (a, c) => (c.schemaType === 'pageCopy' ? a.filter(x => !['delete', 'duplicate', 'unpublish'].includes(x.action)) : a) },
});
