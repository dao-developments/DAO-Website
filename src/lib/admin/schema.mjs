/* What every kind of entry holds, and how /admin asks for it. Used by the forms (src/components/admin) and by the server, which
   refuses anything that does not fit (check.ts). The names match src/lib/cms/convert.mjs. */
const f = o => o, m = o => o, defineType = o => o;
const str = (name, title, o = {}) => ({ name, title, type: 'string', ...o });
const txt = (name, title, o = {}) => ({ name, title, type: 'text', rows: 3, ...o });
const bool = (name, title, description) => ({ name, title, type: 'boolean', description });
const list = (name, title, of, o = {}) => ({ name, title, type: 'array', of, ...o });
export const SECTORS = [['Religious', 'religious'], ['Cultural', 'culture'], ['Civic', 'civil'], ['Urban Planning & Landscaping', 'urban-planning'], ['Hospitality', 'hospitality'], ['Commercial', 'commercial'], ['Educational', 'educational'], ['Healthcare', 'healthcare'], ['Offices', 'offices'], ['Residential Villas & Palaces', 'residential-villas'], ['Residential Housing', 'residential-housing'], ['Interior Design', 'interior-design'], ['Sports & Entertainment', 'sports-entertainment-sector']].map(([title, value]) => ({ title, value }));

/* the hand-made order lists replaced the old position numbers; the number stays in the data only to fetch the projects in two parts */
const pos = f({ name: 'order', type: 'number', hidden: true });
const align = f({ name: 'align', title: 'Text alignment', type: 'string', options: { layout: 'radio', direction: 'horizontal', list: [{ title: 'Normal', value: '' }, { title: 'Start (left in English, right in Arabic)', value: 'start' }, { title: 'Centre', value: 'center' }, { title: 'End', value: 'end' }] } });
/* how the page looks in Google and when its link is shared */
const seo = defineType({ name: 'seo', title: 'Google and sharing', type: 'object', fields: [
  str('title', 'Title in Google', { description: 'About 60 characters are shown. Empty: the name of the page.' }), txt('description', 'Description in Google', { description: 'About 155 characters are shown.' }),
  str('shareTitle', 'Title when shared', { description: 'WhatsApp, LinkedIn, X and Facebook.' }), txt('shareText', 'Text when shared'), f({ name: 'sharePicture', title: 'Picture when shared', type: 'photo', description: 'Best at 1200 x 630. Empty: the first photo of the page.' }), f({ name: 'article', type: 'boolean', hidden: true })] });
const seoBox = (name, title, o = {}) => f({ name, title, type: 'seo', ...o });
const oldAddresses = list('oldAddresses', 'Old addresses that forward here', [m({ type: 'string' })], { readOnly: true, hidden: ({ value }) => !value?.length });
const ADDRESS = 'The last part of the link. When you change it and publish, the old link forwards to the new one in English and Arabic. Google may need some weeks to follow, so change it only when needed.';

const photo = defineType({ name: 'photo', title: 'Photo', type: 'photo',
  description: 'Drop in any image. It is kept at full size. Click on it to choose the point that must stay in view.',
  fields: [
    f({ name: 'roofTop', title: 'Top edge of the building', type: 'number', description: '0 is the top of the photo, 1 the bottom. Screens never cut above this line. Leave empty if not needed.', min: 0, max: 1 }),
    f({ name: 'path', type: 'string', hidden: true, readOnly: true }),
  ] });
const fact = defineType({ name: 'fact', title: 'Fact', type: 'object', fields: [str('label', 'Label'), str('value', 'Value')], preview: { select: { title: 'label', subtitle: 'value' } } });
const para = defineType({ name: 'para', title: 'Paragraph', type: 'object', fields: [txt('text', 'Text', { rows: 5 })], preview: { select: { title: 'text' } } });
const bullets = defineType({ name: 'bullets', title: 'Bullet list', type: 'object', fields: [list('items', 'Points', [m({ type: 'string' })])], preview: { select: { a: 'items.0' }, prepare: ({ a }) => ({ title: a || 'Bullet list', subtitle: 'Bullet list' }) } });
const section = defineType({ name: 'section', title: 'Section', type: 'object', fields: [str('title', 'Title'), list('body', 'Text', [m({ type: 'para' }), m({ type: 'bullets' })]), align,
  str('photos', 'Photos after this section', { options: { layout: 'radio', list: [{ title: 'Automatic', value: '' }, { title: 'No photo', value: 'none' }, { title: 'One wide photo', value: 'one' }, { title: 'Two side by side', value: 'two' }] }, description: 'They come from the list of photos, in its order. What is left goes into the gallery at the end.' })], preview: { select: { title: 'title', subtitle: 'body.0.text' } } });

/* ---- case study blocks ---- */
const ph = (name = 'photo', title = 'Photo') => f({ name, title, type: 'photo' });
const cap = str('cap', 'Caption', { description: 'Use | to split the caption into a left and a right part.' });
const width = f({ name: 'mw', title: 'Largest width (pixels)', type: 'number' });
const item = (fields, title = 'Item', sel = { title: 'h', subtitle: 'x' }) => m({ type: 'object', name: 'item', title, fields: [...fields, f({ name: 'n', type: 'number', hidden: true })], preview: { select: sel } });
const line = m({ type: 'object', name: 'line', title: 'Line', fields: [str('text', 'Text')], preview: { select: { title: 'text' } } });
const block = (t, title, fields, select) => defineType({ name: 'cb_' + t, title, type: 'object', fields: [...fields, align], preview: { select: select ?? { title: fields[0].name === 'photo' ? 'cap' : fields[0].name, media: 'photo' }, prepare: s => ({ title: s.title || title, subtitle: title, media: s.media }) } });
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
  groups: [{ name: 'main', title: 'Main', default: true }, { name: 'en', title: 'English' }, { name: 'ar', title: 'Arabic' }, { name: 'case', title: 'Case study' }, { name: 'seo', title: 'Address and Google' }],
  fields: [
    str('nameEn', 'Name in English', { group: 'main', required: true }), str('nameAr', 'Name in Arabic', { group: 'main' }),
    f({ name: 'slug', title: 'Page address', type: 'slug', group: ['main', 'seo'], description: ADDRESS, from: 'nameEn', required: true }), { ...oldAddresses, group: 'seo' }, seoBox('seoEn', 'English page', { group: 'seo' }), seoBox('seoAr', 'Arabic page', { group: 'seo' }),
    list('sectors', 'Sectors', [m({ type: 'string' })], { group: 'main', options: { list: SECTORS }, required: true }),
    str('layout', 'Page layout', { group: 'main', initialValue: 'standard', options: { layout: 'radio', list: [{ title: 'Like the other projects', value: 'standard' }, { title: 'My own design, built from parts', value: 'case' }] } }),
    list('photos', 'Photos', [m({ type: 'photo' })], { group: 'main', description: 'The first photo opens the page. Drag to reorder.', options: { layout: 'grid' } }),
    bool('highlighted', 'Show near the top of Our Work'), bool('isNew', 'Mark as new'), pos,
    list('factsEn', 'Project facts', [m({ type: 'fact' })], { group: 'en' }), list('sectionsEn', 'Sections', [m({ type: 'section' })], { group: 'en' }),
    list('intro', 'Short description, used when there are no sections', [m({ type: 'text' })], { group: 'en', hidden: ({ document }) => !!document?.sectionsEn?.length }), list('basicFacts', 'Short facts, used when there are no project facts', [m({ type: 'fact' })], { group: 'en', hidden: ({ document }) => !!document?.factsEn?.length }), list('cardFacts', 'Facts that replace the ones above on this page', [m({ type: 'fact' })], { group: 'en', hidden: ({ value }) => !value?.length }),
    list('factsAr', 'Project facts', [m({ type: 'fact' })], { group: 'ar' }), list('sectionsAr', 'Sections', [m({ type: 'section' })], { group: 'ar' }), list('cardAr', 'Name, place and type on cards', [m({ type: 'string' })], { group: 'ar' }),
    f({ name: 'caseStudy', title: 'Case study', type: 'caseStudy', group: 'case', hidden: ({ document }) => document?.layout !== 'case' }),
    str('oldUrl', 'Address on the old site', { readOnly: true, hidden: ({ value }) => !value }),
  ],
  preview: { select: { title: 'nameEn', subtitle: 'nameAr', media: 'photos.0' } } });

const award = defineType({ name: 'award', title: 'Award', type: 'document', fields: [
  str('year', 'Year', { required: true }), str('titleEn', 'Title in English', { required: true }), str('titleAr', 'Title in Arabic'), str('byEn', 'Given by, in English'), str('byAr', 'Given by, in Arabic'), ph(),
  str('show', 'How to show the picture', { options: { list: [{ title: 'Whole banner', value: 'banner' }, { title: 'Badge', value: 'badge' }, { title: 'Whole graphic', value: 'graphic' }, { title: 'Portrait', value: 'portrait' }] }, description: 'Leave empty for an ordinary photo.' }),
  list('projects', 'Projects it was given for', [m({ type: 'reference', to: [{ type: 'project' }] })]), pos, str('oldPath', 'Address on the old site', { hidden: true })],
  preview: { select: { title: 'titleEn', subtitle: 'year', media: 'photo' } } });

const person = defineType({ name: 'person', title: 'Person', type: 'document', fields: [
  str('nameEn', 'Name in English', { required: true }), str('nameAr', 'Name in Arabic', { required: true }), str('roleEn', 'Role in English'), str('roleAr', 'Role in Arabic'), ph('photo', 'Portrait'), bool('noPhoto', 'The picture is a placeholder'),
  str('office', 'Team', { options: { list: ['Riyadh', 'Amman', 'Amman · Riyadh'] }, required: true }), str('officeEn', 'Office shown in English'), str('officeAr', 'Office shown in Arabic'),
  str('group', 'Group', { options: { list: [{ title: 'Founders', value: 'F' }, { title: 'Partners and directors', value: 'L' }, { title: 'Heads of department', value: 'H' }, { title: 'Team', value: 'T' }] }, initialValue: 'T', required: true }),
  pos],
  preview: { select: { title: 'nameEn', subtitle: 'roleEn', media: 'photo' } } });

const client = defineType({ name: 'client', title: 'Client', type: 'document', fields: [str('nameEn', 'Name in English', { required: true }), str('nameAr', 'Name in Arabic'), str('url', 'Website'), ph('logo', 'Logo (white or light, with a transparent background)'), ph('logoAr', 'Logo for the Arabic page, if it has its own'), pos], preview: { select: { title: 'nameEn', media: 'logo' } } });

/* ---- rich text for articles and jobs ---- */
const link = { name: 'link', title: 'Link', type: 'object', fields: [str('href', 'Address'), bool('newTab', 'Open in a new tab')] };
const words = (styles, lists) => m({ type: 'block', styles, lists, marks: { decorators: [{ title: 'Bold', value: 'strong' }, { title: 'Italic', value: 'em' }], annotations: [link] } });
const capt = list('cap', 'Caption', [words([{ title: 'Normal', value: 'normal' }], [])], { max: 1 });
const size = [f({ name: 'w', type: 'number', hidden: true }), f({ name: 'h', type: 'number', hidden: true })];
const figure = defineType({ name: 'figure', title: 'Photo', type: 'object', fields: [ph(), capt, str('alt', 'Description for search engines'), ...size], preview: { select: { media: 'photo', title: 'alt' }, prepare: s => ({ title: s.title || 'Photo', media: s.media }) } });
const code = defineType({ name: 'html', title: 'Embedded code', type: 'object', fields: [txt('code', 'HTML')], preview: { select: { subtitle: 'code' }, prepare: s => ({ title: 'Embedded code', subtitle: s.subtitle }) } });
const gallery = defineType({ name: 'gallery', title: 'Photo group', type: 'object', fields: [list('items', 'Photos', [m({ type: 'figure' }), m({ type: 'html' })]), f({ name: 'cols', title: 'Photos in a row', type: 'number', min: 1, max: 4 }), capt, f({ name: 'old', type: 'boolean', hidden: true })], preview: { select: { media: 'items.0.photo' }, prepare: s => ({ title: 'Photo group', media: s.media }) } });
const rule = defineType({ name: 'rule', title: 'Line', type: 'object', fields: [f({ name: 'x', type: 'string', hidden: true })], preview: { prepare: () => ({ title: 'Line' }) } });
const richText = defineType({ name: 'richText', title: 'Text', type: 'array', of: [words([{ title: 'Normal', value: 'normal' }, { title: 'Heading 2', value: 'h2' }, { title: 'Heading 3', value: 'h3' }, { title: 'Heading 4', value: 'h4' }], [{ title: 'Bullets', value: 'bullet' }]), m({ type: 'figure' }), m({ type: 'gallery' }), m({ type: 'rule' }), m({ type: 'html' })] });
const slug = (from, o = {}) => f({ name: 'slug', title: 'Page address', type: 'slug', description: ADDRESS, from, required: true, ...o });
const body = f({ name: 'body', title: 'Text', type: 'richText' }), order = pos;
const post = defineType({ name: 'post', title: 'News or blog', type: 'document', fields: [
  str('title', 'Title', { required: true }), str('language', 'Language', { options: { layout: 'radio', list: [{ title: 'English', value: 'en' }, { title: 'Arabic', value: 'ar' }] }, initialValue: 'en', required: true }), str('kind', 'Where it appears', { options: { layout: 'radio', list: [{ title: 'News', value: 'news' }, { title: 'Blogs', value: 'blog' }] }, initialValue: 'news', required: true }),
  f({ name: 'date', title: 'Date', type: 'date', required: true }), ph('cover', 'Cover photo'), txt('excerpt', 'Short introduction'), body, align, slug('title', { description: ADDRESS + ' The English and Arabic versions of an article find each other by having the same address, so change both.', from: 'title' }),
  oldAddresses, seoBox('seo', 'Google and sharing'), str('pairWith', 'Address of the same article in the other language'), str('pdf', 'PDF address'), order, f({ name: 'words', type: 'number', hidden: true }), str('oldUrl', 'Address on the old site', { readOnly: true, hidden: ({ value }) => !value })],
  preview: { select: { title: 'title', d: 'date', l: 'language', media: 'cover' }, prepare: ({ title, d, l, media }) => ({ title, subtitle: (l === 'ar' ? 'Arabic' : 'English') + ' · ' + d, media }) } });
const job = defineType({ name: 'job', title: 'Job', type: 'document', fields: [str('title', 'Job title', { required: true }), slug('title'), f({ name: 'date', title: 'Date', type: 'date' }), str('code', 'Reference'), str('city', 'City'), str('country', 'Country'), body, oldAddresses, seoBox('seoEn', 'Google and sharing: English page'), seoBox('seoAr', 'Google and sharing: Arabic page'), order], preview: { select: { title: 'title', subtitle: 'city' } } });
const book = defineType({ name: 'book', title: 'Publication', type: 'document', fields: [ph('cover', 'Cover'), str('titleEn', 'Title in English'), str('titleAr', 'Title in Arabic'), str('byEn', 'Author line in English'), str('byAr', 'Author line in Arabic'), list('textEn', 'Text in English', [m({ type: 'text' })]), list('textAr', 'Text in Arabic', [m({ type: 'text' })]), str('linkEn', 'Link for the English page'), str('linkAr', 'Link for the Arabic page'), str('buttonEn', 'Button in English'), str('buttonAr', 'Button in Arabic'), order], preview: { select: { title: 'titleEn', media: 'cover' } } });

/* fixed copy: the list itself is locked (a text has a fixed place on the page), its words and photos are not */
const locked = { locked: true };
const STARS = 'Words between *stars* are orange. Press Enter for a new line.', PAGE_NAMES = { home: 'Home page', services: 'Expertise page: services' };
const pageCopy = defineType({ name: 'pageCopy', title: 'Page texts and photos', type: 'document', fields: [
  str('title', 'Page', { readOnly: true }), f({ name: 'fixed', type: 'boolean', hidden: true }),
  list('texts', 'Texts', [m({ type: 'object', name: 'copy', fields: [f({ name: 'key', type: 'string', hidden: true }), f({ name: 'keyAr', type: 'string', hidden: true }), txt('en', 'English', { hidden: ({ parent }) => parent?.single !== undefined, description: STARS }), txt('ar', 'Arabic', { hidden: ({ parent }) => parent?.single !== undefined }), txt('single', 'Text', { hidden: ({ parent }) => parent?.single === undefined, description: STARS }), align, str('label', 'Where it is', { readOnly: true })], preview: { select: { en: 'en', s: 'single', subtitle: 'label' }, prepare: ({ en, s, subtitle }) => ({ title: en || s, subtitle }) } })], { description: 'A wording changes everywhere the same words appear.', ...locked }),
  list('photos', 'Photos', [m({ type: 'object', name: 'slot', fields: [f({ name: 'key', type: 'string', hidden: true }), ph(), str('label', 'Where it is', { readOnly: true })], preview: { select: { title: 'label', media: 'photo' } } })], { description: 'Drop in any photo. Then click on it to choose the point that must stay in view.', ...locked }),
], preview: { select: { title: 'title' }, prepare: ({ title }) => ({ title: PAGE_NAMES[title] ?? title }) } });
/* ---- pages, order, FAQ, company ---- */
const HOME = { rasem: 'Rasem Badran', disciplines: 'Our disciplines', grandMosque: 'The Grand Mosque', honours: 'Honours', standards: 'Standards', offices: 'Offices and footer (always last)' };
const homeSection = defineType({ name: 'homeSection', title: 'Section', type: 'object', fields: [str('name', 'Section', { hidden: true }), bool('hidden', 'Hide this section')], preview: { select: { n: 'name', h: 'hidden' }, prepare: ({ n, h }) => ({ title: HOME[n] ?? n, subtitle: h ? 'Hidden' : 'Shown' }) } });
const page = defineType({ name: 'page', title: 'Page settings', type: 'document', fields: [str('title', 'Page', { hidden: true }), str('path', 'Address', { readOnly: true, description: 'The main pages keep their addresses, so Google and the menu always find them.' }),
  list('sections', 'Sections of the home page', [m({ type: 'homeSection' })], { description: 'Drag to change the order. Open one to hide it. The opening photo always comes first.', hidden: ({ document }) => document?.path !== '/', fixed: true }),
  seoBox('seoEn', 'English page'), seoBox('seoAr', 'Arabic page')], preview: { select: { title: 'title', subtitle: 'path' } } });
const LISTS = { project: 'Projects', award: 'Awards', person: 'People', client: 'Our Clients', book: 'Publications' };
const ordering = defineType({ name: 'ordering', title: 'Order', type: 'document', fields: [f({ name: 'of', type: 'string', hidden: true }), list('items', 'Order', [m({ type: 'reference', to: Object.keys(LISTS).map(type => ({ type })) })], { description: 'Drag to change the order on the website. A new project comes first until you place it here.' })], preview: { select: { of: 'of' }, prepare: ({ of }) => ({ title: 'Order of ' + (LISTS[of] ?? of) }) } });
const question = defineType({ name: 'question', title: 'Question', type: 'object', fields: [str('qEn', 'Question in English'), txt('aEn', 'Answer in English', { rows: 5 }), str('qAr', 'Question in Arabic'), txt('aAr', 'Answer in Arabic', { rows: 5 }), str('photo', 'Photo shown beside it', { description: 'The short name of one of the photos below. Can stay empty.' })], preview: { select: { title: 'qEn', subtitle: 'aEn' } } });
const faqPhoto = defineType({ name: 'faqPhoto', title: 'Photo', type: 'object', fields: [str('name', 'Short name', { required: true }), ph(), str('creditEn', 'Name and city in English'), str('creditAr', 'Name and city in Arabic')], preview: { select: { title: 'creditEn', subtitle: 'name', media: 'photo' } } });
const faq = defineType({ name: 'faq', title: 'FAQ', type: 'document', fields: [bool('arReady', 'Show the Arabic page', 'Off: /ar/faq sends visitors to the English page. Turn it on once the Arabic has been checked.'), str('headingEn', 'Heading in English', { description: 'Words between *stars* are orange.' }), str('headingAr', 'Heading in Arabic'), txt('introEn', 'Introduction in English'), txt('introAr', 'Introduction in Arabic'), list('items', 'Questions', [m({ type: 'question' })]), list('photos', 'Photos', [m({ type: 'faqPhoto' })]),
  str('titleEn', 'Google title, English'), str('titleAr', 'Google title, Arabic'), txt('descriptionEn', 'Google description, English'), txt('descriptionAr', 'Google description, Arabic'), ph('share', 'Picture when shared')], preview: { prepare: () => ({ title: 'FAQ' }) } });
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const office = defineType({ name: 'office', title: 'Office', type: 'object', fields: [f({ name: 'id', type: 'string', hidden: true }), str('name', 'Legal name'), str('street', 'Street'), str('city', 'City', { required: true }), str('region', 'Region'), str('zip', 'Postal code'), str('co', 'Country code', { description: 'Two letters, such as SA, JO or IQ.' }), str('tel', 'Phone'), str('fax', 'Fax'), str('email', 'Email'), f({ name: 'place', title: 'Place on the map', type: 'geopoint' }), list('days', 'Open on', [m({ type: 'string' })], { options: { list: DAYS } }), str('opens', 'Opens at', { description: 'Such as 08:00' }), str('closes', 'Closes at')], preview: { select: { title: 'city', subtitle: 'street' } } });
const company = defineType({ name: 'company', title: 'Company details for Google and AI', type: 'document', groups: [{ name: 'c', title: 'Company', default: true }, { name: 'o', title: 'Offices' }, { name: 'ai', title: 'AI text' }], fields: [str('name', 'Name', { group: 'c' }), list('alternateNames', 'Other names', [m({ type: 'string' })], { group: 'c' }), str('legalName', 'Legal name', { group: 'c' }), str('founded', 'Founded', { group: 'c' }), str('founder', 'Founder', { group: 'c' }), list('founderLinks', 'Pages about the founder', [m({ type: 'string' })], { group: 'c' }), txt('descriptionEn', 'Description in English', { group: 'c' }), txt('descriptionAr', 'Description in Arabic', { group: 'c' }), list('knowsAbout', 'Fields of work', [m({ type: 'string' })], { group: 'c' }), list('countries', 'Countries', [m({ type: 'string' })], { group: 'c' }), str('region', 'Region', { group: 'c' }), str('priceRange', 'Price level', { group: 'c' }), list('links', 'Social pages', [m({ type: 'string' })], { group: 'c' }),
  list('offices', 'Offices', [m({ type: 'office' })], { group: 'o', description: 'What Google is told. The addresses printed on the Contact page and in the footer are edited on those pages.' }), txt('llms', 'Text for AI tools (/llms.txt)', { group: 'ai', rows: 30, description: 'ChatGPT, Gemini, Claude and others can read this page.' })], preview: { prepare: () => ({ title: 'Company details for Google and AI' }) } });
const ALL = [seo, homeSection, page, ordering, question, faqPhoto, faq, office, company, photo, fact, para, bullets, section, ...blocks, caseStudy, project, award, person, client, figure, code, gallery, rule, richText, post, job, book, pageCopy];

export const TYPES = Object.fromEntries(ALL.map(t => [t.name, t]));
/** entries there is exactly one of: never added, never removed */
export const SINGLE = ['pageCopy', 'page', 'ordering', 'faq', 'company'];
export const MANY = ['project', 'award', 'person', 'post', 'job', 'book', 'client'];
/** the fields of a named or written-out object, or null for a plain value */
export const fieldsOf = t => t.fields ?? TYPES[t.type]?.fields ?? null;
export const kindOf = t => (['string', 'text', 'number', 'boolean', 'date', 'slug', 'array', 'photo', 'block', 'reference', 'geopoint', 'object'].includes(t.type) ? t.type : TYPES[t.type]?.type === 'array' ? 'array' : 'object');
export const membersOf = t => t.of ?? TYPES[t.type]?.of ?? [];
/** the kind of list item a value is */
export const memberOf = (t, v) => { const M = membersOf(t); return typeof v === 'object' && v ? M.find(x => (x.name ?? x.type) === v._type) : M.find(x => ['string', 'text', 'number'].includes(x.type)); };
export const titleOfType = t => t.title ?? TYPES[t.type]?.title ?? t.name ?? t.type;
const ORDERS = { project: 'Order of projects', award: 'Order of awards', person: 'Order of people', client: 'Order of clients', book: 'Order of publications' };
/** what an entry is called in /admin */
export const nameOf = d => d.nameEn || d.titleEn || d.nameAr || d.titleAr || (d._type === 'ordering' ? ORDERS[d._id.slice(6)] ?? 'Order' : { home: 'Home page', services: 'Expertise page: services' }[d.title] || d.title || TYPES[d._type]?.title || d._type);
