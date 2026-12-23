/* The editor's forms. Field names match lib/convert.mjs. */
import { defineType, defineField, defineArrayMember } from 'sanity';
const f = defineField, m = defineArrayMember;
const str = (name, title, o = {}) => f({ name, title, type: 'string', ...o });
const txt = (name, title, o = {}) => f({ name, title, type: 'text', rows: 3, ...o });
const bool = (name, title, description) => f({ name, title, type: 'boolean', description });
const list = (name, title, of, o = {}) => f({ name, title, type: 'array', of, ...o });
export const SECTORS = [['Religious', 'religious'], ['Cultural', 'culture'], ['Civic', 'civil'], ['Urban Planning & Landscaping', 'urban-planning'], ['Hospitality', 'hospitality'], ['Commercial', 'commercial'], ['Educational', 'educational'], ['Healthcare', 'healthcare'], ['Offices', 'offices'], ['Residential Villas & Palaces', 'residential-villas'], ['Residential Housing', 'residential-housing'], ['Interior Design', 'interior-design'], ['Sports & Entertainment', 'sports-entertainment-sector']].map(([title, value]) => ({ title, value }));

const photo = defineType({ name: 'photo', title: 'Photo', type: 'image', options: { hotspot: true },
  description: 'Drop in any image. It is kept at full size. Use the crop tool to mark the part that must stay in view.',
  fields: [
    f({ name: 'roofTop', title: 'Top edge of the building', type: 'number', description: '0 is the top of the photo, 1 the bottom. Screens never cut above this line. Leave empty if not needed.', validation: r => r.min(0).max(1) }),
    f({ name: 'path', type: 'string', hidden: true, readOnly: true }),
  ] });
const fact = defineType({ name: 'fact', title: 'Fact', type: 'object', fields: [str('label', 'Label'), str('value', 'Value')], preview: { select: { title: 'label', subtitle: 'value' } } });
const para = defineType({ name: 'para', title: 'Paragraph', type: 'object', fields: [txt('text', 'Text', { rows: 5 })], preview: { select: { title: 'text' } } });
const bullets = defineType({ name: 'bullets', title: 'Bullet list', type: 'object', fields: [list('items', 'Points', [m({ type: 'string' })])], preview: { select: { a: 'items.0' }, prepare: ({ a }) => ({ title: a || 'Bullet list', subtitle: 'Bullet list' }) } });
const section = defineType({ name: 'section', title: 'Section', type: 'object', fields: [str('title', 'Title'), list('body', 'Text', [m({ type: 'para' }), m({ type: 'bullets' })])], preview: { select: { title: 'title', subtitle: 'body.0.text' } } });

/* ---- case study blocks ---- */
const ph = (name = 'photo', title = 'Photo') => f({ name, title, type: 'photo' });
const cap = str('cap', 'Caption', { description: 'Use | to split the caption into a left and a right part.' });
const width = f({ name: 'mw', title: 'Largest width (pixels)', type: 'number' });
const item = (fields, title = 'Item', sel = { title: 'h', subtitle: 'x' }) => m({ type: 'object', name: 'item', title, fields: [...fields, f({ name: 'n', type: 'number', hidden: true })], preview: { select: sel } });
const line = m({ type: 'object', name: 'line', title: 'Line', fields: [str('text', 'Text')], preview: { select: { title: 'text' } } });
const block = (t, title, fields, select) => defineType({ name: 'cb_' + t, title, type: 'object', fields, preview: { select: select ?? { title: fields[0].name === 'photo' ? 'cap' : fields[0].name, media: 'photo' }, prepare: s => ({ title: s.title || title, subtitle: title, media: s.media }) } });
const blocks = [
  block('act', 'Chapter opener', [str('name', 'Title'), str('n', 'Number')]),
  block('sec', 'Section heading', [str('h', 'Heading'), str('no', 'Number'), str('pre', 'Line above'), str('k', 'Line below'), str('k2', 'Second line below'), str('tag', 'Tag')]),
  block('lbl', 'Small heading', [str('x', 'Text')]),
  block('p', 'Paragraph', [txt('x', 'Text', { rows: 6 }), str('src', 'Source'), bool('it', 'Italic')]),
  block('stmt', 'Statement', [txt('x', 'Text'), bool('pl', 'Plain style')]),
  block('q', 'Question', [txt('x', 'Text')]),
  block('img', 'Full photo', [ph(), cap, width, bool('sketch', 'This is a sketch')]),
  block('imgs', 'Photo row', [list('items', 'Photos', [item([ph(), cap], 'Photo', { title: 'cap', media: 'photo' })]), cap, bool('pair', 'Show as a matched pair'), bool('mid', 'Medium width'), bool('tight', 'Small gaps')], { title: 'cap', media: 'items.0.photo' }),
  block('draw', 'Drawing', [ph(), cap, width]),
  block('split', 'Text beside photo', [str('h', 'Heading'), txt('x', 'Text', { rows: 6 }), str('src', 'Source'), ph('img'), cap], { title: 'h', media: 'img' }),
  block('quote', 'Quote', [txt('x', 'Quote'), str('by', 'Name'), str('note', 'Note'), ph('portrait', 'Portrait'), f({ name: 'side', title: 'Photo at the side', type: 'object', fields: [ph(), str('cap', 'Caption')] })]),
  block('iq', 'Quote on a photo', [txt('x', 'Quote'), str('by', 'Name'), str('note', 'Note'), ph('img')], { title: 'x', media: 'img' }),
  block('rows', 'Rows with pictures', [list('items', 'Rows', [item([str('h', 'Heading'), str('k', 'Small label'), txt('x', 'Text'), ph('img')])]), bool('g', 'Grey ground')], { title: 'items.0.h' }),
  block('cards', 'Cards', [list('items', 'Cards', [item([str('h', 'Heading'), str('sub', 'Bold line'), txt('x', 'Text'), ph()])])], { title: 'items.0.h' }),
  block('feat', 'Feature', [list('items', 'Texts', [item([str('h', 'Heading'), str('k', 'Small label'), str('yr', 'Year'), txt('x', 'Text'), str('note', 'Note')])]), ph('img'), cap, str('big', 'Large word instead of a photo'), bool('logo', 'The picture is a logo'), bool('g', 'Grey ground')], { title: 'items.0.h', media: 'img' }),
  block('tl', 'Timeline', [str('h', 'Label'), list('items', 'Dates', [item([str('year', 'Year'), str('h', 'Title'), txt('x', 'Text'), str('source', 'Source'), str('phase', 'Phase')], 'Date', { title: 'year', subtitle: 'h' })]), list('hi', 'Years filled in orange', [m({ type: 'string' })]), list('ol', 'Years with an outline', [m({ type: 'string' })])]),
  block('seq', 'Sequence of words', [list('items', 'Words', [line]), str('cap', 'Caption')], { title: 'cap' }),
  block('legend', 'Numbered legend', [list('items', 'Entries', [line])], { title: 'items.0.text' }),
  block('end', 'Closing words', [txt('x', 'Text'), str('pre', 'Line above'), str('by', 'Name')]),
];
const caseStudy = defineType({ name: 'caseStudy', title: 'Case study', type: 'object', fields: [
  str('tag', 'Line above the title'), str('title', 'Title'), str('ar', 'Arabic title'), str('sub', 'Line under the title'), ph('hero', 'Opening photo'), str('heroCap', 'Opening photo source'),
  txt('statement', 'Opening statement'), bool('bar', 'Bar beside the statement'), list('meta', 'Key facts', [m({ type: 'string' })]),
  f({ name: 'award', title: 'Award on the opening photo', type: 'object', fields: [str('year', 'Year'), str('name', 'Award')] }), ph('emblem', 'Award emblem'),
  list('blocks', 'Page blocks', blocks.map(b => m({ type: b.name })), { description: 'Add, remove and drag to reorder.' })] });

const project = defineType({ name: 'project', title: 'Project', type: 'document',
  groups: [{ name: 'main', title: 'Main', default: true }, { name: 'en', title: 'English' }, { name: 'ar', title: 'Arabic' }, { name: 'case', title: 'Case study' }],
  fields: [
    str('nameEn', 'Name in English', { group: 'main', validation: r => r.required() }), str('nameAr', 'Name in Arabic', { group: 'main' }),
    f({ name: 'slug', title: 'Page address', type: 'slug', group: 'main', options: { source: 'nameEn' }, validation: r => r.required() }),
    list('sectors', 'Sectors', [m({ type: 'string' })], { group: 'main', options: { list: SECTORS }, validation: r => r.required().min(1) }),
    str('layout', 'Page layout', { group: 'main', initialValue: 'standard', options: { layout: 'radio', list: [{ title: 'Standard project page', value: 'standard' }, { title: 'Case study, built from blocks (English page)', value: 'case' }] } }),
    list('photos', 'Photos', [m({ type: 'photo' })], { group: 'main', description: 'The first photo opens the page. Drag to reorder.', options: { layout: 'grid' } }),
    bool('highlighted', 'Show near the top of Our Work'), bool('isNew', 'Mark as new'), f({ name: 'order', title: 'Position in the list', type: 'number', group: 'main' }),
    list('factsEn', 'Project facts', [m({ type: 'fact' })], { group: 'en' }), list('sectionsEn', 'Sections', [m({ type: 'section' })], { group: 'en' }),
    list('intro', 'Short description, used when there are no sections', [m({ type: 'text' })], { group: 'en' }), list('basicFacts', 'Short facts, used when there are no project facts', [m({ type: 'fact' })], { group: 'en' }), list('cardFacts', 'Facts that replace the ones above on this page', [m({ type: 'fact' })], { group: 'en' }),
    list('factsAr', 'Project facts', [m({ type: 'fact' })], { group: 'ar' }), list('sectionsAr', 'Sections', [m({ type: 'section' })], { group: 'ar' }), list('cardAr', 'Name, place and type on cards', [m({ type: 'string' })], { group: 'ar' }),
    f({ name: 'caseStudy', title: 'Case study', type: 'caseStudy', group: 'case', hidden: ({ document }) => document?.layout !== 'case' }),
    str('oldUrl', 'Address on the old site', { readOnly: true, hidden: ({ value }) => !value }),
  ],
  orderings: [{ title: 'Site order', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
  preview: { select: { title: 'nameEn', subtitle: 'nameAr', media: 'photos.0' } } });

const award = defineType({ name: 'award', title: 'Award', type: 'document', fields: [
  str('year', 'Year', { validation: r => r.required() }), str('titleEn', 'Title in English', { validation: r => r.required() }), str('titleAr', 'Title in Arabic'), str('byEn', 'Given by, in English'), str('byAr', 'Given by, in Arabic'), ph(),
  str('show', 'How to show the picture', { options: { list: [{ title: 'Whole banner', value: 'banner' }, { title: 'Badge', value: 'badge' }, { title: 'Whole graphic', value: 'graphic' }, { title: 'Portrait', value: 'portrait' }] }, description: 'Leave empty for an ordinary photo.' }),
  list('projects', 'Projects it was given for', [m({ type: 'reference', to: [{ type: 'project' }] })]), f({ name: 'order', title: 'Position in the list', type: 'number' }), str('oldPath', 'Address on the old site', { hidden: true })],
  preview: { select: { title: 'titleEn', subtitle: 'year', media: 'photo' } } });

const person = defineType({ name: 'person', title: 'Person', type: 'document', fields: [
  str('nameEn', 'Name in English', { validation: r => r.required() }), str('nameAr', 'Name in Arabic', { validation: r => r.required() }), str('roleEn', 'Role in English'), str('roleAr', 'Role in Arabic'), ph('photo', 'Portrait'), bool('noPhoto', 'The picture is a placeholder'),
  str('office', 'Team', { options: { list: ['Riyadh', 'Amman', 'Amman · Riyadh'] }, validation: r => r.required() }), str('officeEn', 'Office shown in English'), str('officeAr', 'Office shown in Arabic'),
  str('group', 'Group', { options: { list: [{ title: 'Founders', value: 'F' }, { title: 'Partners and directors', value: 'L' }, { title: 'Heads of department', value: 'H' }, { title: 'Team', value: 'T' }] }, initialValue: 'T', validation: r => r.required() }),
  f({ name: 'order', title: 'Position in the list', type: 'number' })],
  preview: { select: { title: 'nameEn', subtitle: 'roleEn', media: 'photo' } } });

const client = defineType({ name: 'client', title: 'Client', type: 'document', fields: [str('nameEn', 'Name in English', { validation: r => r.required() }), str('nameAr', 'Name in Arabic'), str('url', 'Website'), ph('logo', 'Logo (white or light, with a transparent background)'), ph('logoAr', 'Logo for the Arabic page, if it has its own'), f({ name: 'order', title: 'Position in the row', type: 'number' })], preview: { select: { title: 'nameEn', media: 'logo' } } });

/* ---- rich text for articles and jobs ---- */
const link = { name: 'link', title: 'Link', type: 'object', fields: [str('href', 'Address'), bool('newTab', 'Open in a new tab')] };
const words = (styles, lists) => m({ type: 'block', styles, lists, marks: { decorators: [{ title: 'Bold', value: 'strong' }, { title: 'Italic', value: 'em' }], annotations: [link] } });
const capt = list('cap', 'Caption', [words([{ title: 'Normal', value: 'normal' }], [])], { validation: r => r.max(1) });
const size = [f({ name: 'w', type: 'number', hidden: true }), f({ name: 'h', type: 'number', hidden: true })];
const figure = defineType({ name: 'figure', title: 'Photo', type: 'object', fields: [ph(), capt, str('alt', 'Description for search engines'), ...size], preview: { select: { media: 'photo', title: 'alt' }, prepare: s => ({ title: s.title || 'Photo', media: s.media }) } });
const code = defineType({ name: 'html', title: 'Embedded code', type: 'object', fields: [txt('code', 'HTML')], preview: { select: { subtitle: 'code' }, prepare: s => ({ title: 'Embedded code', subtitle: s.subtitle }) } });
const gallery = defineType({ name: 'gallery', title: 'Photo group', type: 'object', fields: [list('items', 'Photos', [m({ type: 'figure' }), m({ type: 'html' })]), f({ name: 'cols', title: 'Photos in a row', type: 'number', validation: r => r.min(1).max(4) }), capt, f({ name: 'old', type: 'boolean', hidden: true })], preview: { select: { media: 'items.0.photo' }, prepare: s => ({ title: 'Photo group', media: s.media }) } });
const rule = defineType({ name: 'rule', title: 'Line', type: 'object', fields: [f({ name: 'x', type: 'string', hidden: true })], preview: { prepare: () => ({ title: 'Line' }) } });
const richText = defineType({ name: 'richText', title: 'Text', type: 'array', of: [words([{ title: 'Normal', value: 'normal' }, { title: 'Heading 2', value: 'h2' }, { title: 'Heading 3', value: 'h3' }, { title: 'Heading 4', value: 'h4' }], [{ title: 'Bullets', value: 'bullet' }]), m({ type: 'figure' }), m({ type: 'gallery' }), m({ type: 'rule' }), m({ type: 'html' })] });
const slug = (from, o = {}) => f({ name: 'slug', title: 'Page address', type: 'slug', options: { source: from }, validation: r => r.required(), ...o });
const body = f({ name: 'body', title: 'Text', type: 'richText' }), order = f({ name: 'order', title: 'Position in the list', type: 'number' });
const post = defineType({ name: 'post', title: 'News or blog', type: 'document', fields: [
  str('title', 'Title', { validation: r => r.required() }), str('language', 'Language', { options: { layout: 'radio', list: [{ title: 'English', value: 'en' }, { title: 'Arabic', value: 'ar' }] }, initialValue: 'en', validation: r => r.required() }), str('kind', 'Where it appears', { options: { layout: 'radio', list: [{ title: 'News', value: 'news' }, { title: 'Blogs', value: 'blog' }] }, initialValue: 'news', validation: r => r.required() }),
  f({ name: 'date', title: 'Date', type: 'date', validation: r => r.required() }), ph('cover', 'Cover photo'), txt('excerpt', 'Short introduction'), body, slug('title', { options: { source: 'title', isUnique: async (v, c) => { const id = c.document._id.replace(/^drafts\./, ''); return c.getClient({ apiVersion: '2025-02-19' }).fetch('!defined(*[_type == "post" && language == $l && slug.current == $v && !(_id in [$id, "drafts." + $id])][0]._id)', { l: c.document.language, v, id }); } } }),
  str('pairWith', 'Address of the same article in the other language'), str('pdf', 'PDF address'), order, f({ name: 'words', type: 'number', hidden: true }), str('oldUrl', 'Address on the old site', { readOnly: true, hidden: ({ value }) => !value })],
  preview: { select: { title: 'title', d: 'date', l: 'language', media: 'cover' }, prepare: ({ title, d, l, media }) => ({ title, subtitle: (l === 'ar' ? 'Arabic' : 'English') + ' · ' + d, media }) } });
const job = defineType({ name: 'job', title: 'Job', type: 'document', fields: [str('title', 'Job title', { validation: r => r.required() }), slug('title'), f({ name: 'date', title: 'Date', type: 'date' }), str('code', 'Reference'), str('city', 'City'), str('country', 'Country'), body, order], preview: { select: { title: 'title', subtitle: 'city' } } });
const book = defineType({ name: 'book', title: 'Publication', type: 'document', fields: [ph('cover', 'Cover'), str('titleEn', 'Title in English'), str('titleAr', 'Title in Arabic'), str('byEn', 'Author line in English'), str('byAr', 'Author line in Arabic'), list('textEn', 'Text in English', [m({ type: 'text' })]), list('textAr', 'Text in Arabic', [m({ type: 'text' })]), str('linkEn', 'Link for the English page'), str('linkAr', 'Link for the Arabic page'), str('buttonEn', 'Button in English'), str('buttonAr', 'Button in Arabic'), order], preview: { select: { title: 'titleEn', media: 'cover' } } });

/* fixed copy: the list itself is locked (a text has a fixed place on the page), its words and photos are not */
const locked = { options: { disableActions: ['add', 'addBefore', 'addAfter', 'duplicate', 'remove', 'copy'], sortable: false } };
const pageCopy = defineType({ name: 'pageCopy', title: 'Page texts and photos', type: 'document', groups: [{ name: 't', title: 'Texts', default: true }, { name: 'p', title: 'Photos' }], fields: [
  str('title', 'Page', { readOnly: true }), f({ name: 'fixed', type: 'boolean', hidden: true }),
  list('texts', 'Texts', [m({ type: 'object', name: 'copy', fields: [f({ name: 'key', type: 'string', hidden: true }), f({ name: 'keyAr', type: 'string', hidden: true }), str('label', 'Where it is', { readOnly: true }), txt('en', 'English', { hidden: ({ parent }) => parent?.single !== undefined }), txt('ar', 'Arabic', { hidden: ({ parent }) => parent?.single !== undefined }), txt('single', 'Text', { hidden: ({ parent }) => parent?.single === undefined })], preview: { select: { en: 'en', s: 'single', subtitle: 'label' }, prepare: ({ en, s, subtitle }) => ({ title: en || s, subtitle }) } })], { group: 't', description: 'Put *stars* around words to make them orange, and press Enter for a new line. A wording changes everywhere the same words appear.', ...locked }),
  list('photos', 'Photos', [m({ type: 'object', name: 'slot', fields: [f({ name: 'key', type: 'string', hidden: true }), str('label', 'Where it is', { readOnly: true }), ph()], preview: { select: { title: 'label', media: 'photo' } } })], { group: 'p', description: 'Drop in any photo. Then press the crop button to choose the point that must stay in view.', ...locked }),
], preview: { select: { title: 'title' } } });
const previewKey = defineType({ name: 'previewKey', type: 'document', fields: [str('note', 'Note')] });
export const schemaTypes = [photo, fact, para, bullets, section, ...blocks, caseStudy, project, award, person, client, figure, code, gallery, rule, richText, post, job, book, pageCopy, previewKey];
