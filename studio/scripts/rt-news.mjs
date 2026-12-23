import fs from 'fs'; import { fromHTML, toHTML, same } from '../../src/lib/cms/richtext.mjs';
const r = f => JSON.parse(fs.readFileSync(`../content/${f}.json`, 'utf8')), I = r('insights'), J = r('careers').jobs; let bad = 0, raw = 0, n = 0; const why = {};
for (const x of [...I.en, ...I.ar, ...J]) { const c = fromHTML(x.h); n += c.pieces; raw += c.raw; if (!same(toHTML(c.blocks), x.h)) { bad++; if (bad < 4) console.log('DIFF', x.s); } c.blocks.filter(b => b._type === 'html').forEach(b => { const k = b.code.slice(0, 150).replace(/src="[^"]*"/g, 'src'); why[k] = (why[k] || 0) + 1; }); }
console.log('articles and jobs', I.en.length + I.ar.length + J.length, 'changed', bad, 'pieces', n, 'kept as raw html', raw); console.log(Object.entries(why).sort((a, b) => b[1] - a[1]).slice(0, 14));
