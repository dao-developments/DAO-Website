/* Who We Are > Our Clients (client, 17 Dec 2026): one WebP per client logo, from the official files collected in
   "DAO website/Client Logos/source" (each client's own website, or Wikipedia where the site blocks downloads).
   Every logo is drawn once from its source: SVGs at high density, bitmaps as they are. Margins are trimmed and the
   result is 240 px tall (about 3x the size it is shown at), WebP with transparency.
   A few files are the client's white "on dark" version; those are recoloured to a dark ink (TINT).
   Run: node scripts/make-client-logos.mjs   ->  public/img/clients/*.webp and content/client-logo-sizes.json */
import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const SRC = process.argv[2] || 'C:/Users/m.arnaout/Desktop/WorkFiles/DAO website/Client Logos/source';
const OUT = 'public/img/clients';
const H = 240;
const SIZES = {}; // id -> [w, h], saved to content/client-logo-sizes.json for the page layout

/* white-only source files, and the ink they are given */
const TINT = { darglobal: '#1d2b3a', rsg: '#173a3f', sela: '#111111' };

fs.mkdirSync(OUT, { recursive: true });

const svgText = (f) => fs.readFileSync(path.join(SRC, f), 'utf8')
  .replace(/<script[\s\S]*?<\/script>/gi, '').replace(/\son\w+="[^"]*"/gi, '');

async function fromSvg(svg) {
  const vb = svg.match(/viewBox="([^"]+)"/)?.[1].split(/[\s,]+/).map(Number);
  const hh = vb ? vb[3] : 100;
  const density = Math.min(2400, Math.max(72, Math.ceil((H * 3 / hh) * 72)));
  return sharp(Buffer.from(svg), { density }).png().toBuffer();
}

async function finish(id, input) {
  const img = sharp(input).ensureAlpha().trim({ threshold: 4 });
  const buf = await img.png().toBuffer();
  const m = await sharp(buf).metadata();
  const out = await sharp(buf).resize({ height: Math.min(H, m.height), withoutEnlargement: true })
    .webp({ quality: 92, alphaQuality: 100, effort: 6 }).toBuffer({ resolveWithObject: true });
  fs.writeFileSync(path.join(OUT, id + '.webp'), out.data);
  SIZES[id] = [out.info.width, out.info.height];
  console.log(id.padEnd(22), `${out.info.width}x${out.info.height}`, Math.round(out.data.length / 1024) + ' KB');
}

/* a white bitmap logo -> the same shape in ink */
async function tintBitmap(input, ink) {
  const { data, info } = await sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const [r, g, b] = [1, 3, 5].map(i => parseInt(ink.slice(i, i + 2), 16));
  for (let i = 0; i < data.length; i += 4) { data[i] = r; data[i + 1] = g; data[i + 2] = b; }
  return sharp(data, { raw: info }).png().toBuffer();
}

for (const f of fs.readdirSync(SRC).sort()) {
  const id = f.replace(/\.[^.]+$/, '');
  if (/^sda-/.test(f)) continue; // handled below
  if (f.endsWith('.svg')) {
    let svg = svgText(f);
    if (TINT[id]) svg = svg.replace(/(fill|stroke)(=")(white|#fff|#ffffff)"/gi, `$1$2${TINT[id]}"`).replace(/(fill|stroke):\s*(white|#fff|#ffffff)\b/gi, `$1:${TINT[id]}`);
    if (id === 'rafal') svg = svg.replace(/<path d="M0 110[^>]*fill="white"\/>/, ''); // its footer file sits on a white box
    if (id === 'boutique') {
      // one file carries both wordmarks and shows one by page direction: make an English and an Arabic version
      const ink = svg.replace('fill="currentColor"', 'fill="#01272e"');
      await finish('boutique', await fromSvg(ink.replace('<style>', '<style>.text-ar{display:none}')));
      await finish('boutique-ar', await fromSvg(ink.replace('<style>', '<style>.text-en{display:none}')));
      continue;
    }
    await finish(id, await fromSvg(svg));
  } else {
    await finish(id, TINT[id] ? await tintBitmap(path.join(SRC, f), TINT[id]) : path.join(SRC, f));
  }
}

/* Sharqia Development Authority: the site shows its wordmark and symbol side by side */
{
  const text = await sharp(await fromSvg(svgText('sda-text.svg'))).trim().png().toBuffer();
  const sym = await sharp(await fromSvg(svgText('sda-symbol.svg'))).trim().png().toBuffer();
  const tm = await sharp(text).metadata(), sm = await sharp(sym).metadata();
  const symH = Math.round(tm.height * 2.2), symW = Math.round(sm.width * symH / sm.height), gap = Math.round(symH * .18);
  const symR = await sharp(sym).resize({ height: symH }).png().toBuffer();
  const W = tm.width + gap + symW, HH = symH;
  await finish('sda', await sharp({ create: { width: W, height: HH, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: text, left: 0, top: Math.round((HH - tm.height) / 2) }, { input: symR, left: tm.width + gap, top: 0 }]).png().toBuffer());
}

fs.writeFileSync('content/client-logo-sizes.json', JSON.stringify(Object.fromEntries(Object.entries(SIZES).sort())) + '\n');
