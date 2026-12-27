/* Photos put in through /admin. The file is kept exactly as it came (originals/), never shown to visitors. What they see is made
   from it: full size up to 3840 pixels, and narrower copies the first time each is asked for. A photo is known by the
   fingerprint of its content, so the same photo is stored once and no name can point anywhere else.
   MEDIA_DIR must lie outside the folder the website is deployed to: a new version of the site replaces that folder. */
import { createHash, randomBytes } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { q } from './db';
import { Refuse } from './entries';

export const MAX = 40 * 1024 * 1024;
export const mediaDir = () => process.env.MEDIA_DIR || path.join(process.cwd(), '.data', 'media');
const dir = (d: string) => path.join(mediaDir(), d);
const KINDS: Record<string, string> = { jpeg: 'jpg', png: 'png', webp: 'webp', heif: 'avif', tiff: 'tif', svg: 'svg', gif: 'gif' };
const put = async (to: string, data: Buffer) => { await fs.mkdir(path.dirname(to), { recursive: true }); const t = `${to}.${randomBytes(6).toString('hex')}`; await fs.writeFile(t, data); await fs.rename(t, to); };
const open = (b: Buffer | string) => sharp(b, { limitInputPixels: 120_000_000, failOn: 'error' });
/* a drawing may hold shapes only */
const BAD_SVG = /<\s*(script|foreignobject|iframe|embed|object|use|image|animate|set|a)\b|\son\w+\s*=|javascript:|<!entity|<!doctype[^>]*\[|(href|src)\s*=\s*["']?\s*(?!#)|url\(\s*["']?\s*(?!#)|@import|<\?xml-stylesheet/i;

export async function upload(data: Buffer, name: string, who: string): Promise<{ path: string; w: number; h: number }> {
  if (!process.env.MEDIA_DIR && process.env.NODE_ENV === 'production') throw new Refuse('Photos cannot be kept yet: MEDIA_DIR is missing in the server settings.', 503);
  if (!data.length || data.length > MAX) throw new Refuse('The photo is larger than 40 MB.');
  let m: Awaited<ReturnType<ReturnType<typeof open>['metadata']>>; try { m = await open(data).metadata(); } catch { throw new Refuse('This file is not a photo the website can read. Use JPG, PNG, WebP, AVIF, TIFF or SVG.'); }
  const ext = KINDS[m.format ?? '']; if (!ext || !m.width || !m.height) throw new Refuse('This file is not a photo the website can read. Use JPG, PNG, WebP, AVIF, TIFF or SVG.');
  const id = createHash('sha256').update(data).digest('hex').slice(0, 24); let web = data, w = m.width, h = m.height;
  if (ext === 'svg') { if (data.length > 5e6 || BAD_SVG.test(data.toString('utf8'))) throw new Refuse('This drawing holds more than shapes (scripts or links), so it is not accepted. Save it as a plain SVG or as PNG.'); }
  else try { const r = await open(data).rotate().resize({ width: 3840, withoutEnlargement: true }).webp({ quality: 90, effort: 4 }).toBuffer({ resolveWithObject: true }); web = r.data; w = r.info.width; h = r.info.height; } catch { throw new Refuse('This photo is damaged or too large to read.'); }
  const file = `${id}-${w}x${h}.${ext === 'svg' ? 'svg' : 'webp'}`, original = `${id}.${ext}`;
  await put(path.join(dir('originals'), original), data); await put(path.join(dir('web'), file), web);
  await q('insert into uploads (file, original, name, type, size, w, h, who) values ($1, $2, $3, $4, $5, $6, $7, $8) on conflict (file) do nothing', [file, original, name.replace(/[\u0000-\u001f<>"]/g, '').slice(0, 200), ext, data.length, w, h, who]);
  return { path: '/media/' + file, w, h };
}

const WIDTHS = [16, 32, 48, 64, 96, 128, 256, 384, 600, 640, 800, 828, 900, 1080, 1125, 1200, 1440, 1600, 1920, 2048, 2560, 2880, 3200, 3840], SOFT = [6, 10];
const NAME = /^([0-9a-f]{24}-\d{1,5}x\d{1,5})(?:-(\d{1,4})|-soft(\d{1,2}))?\.(webp|svg)$/;
const making = new Map<string, Promise<Buffer>>();
/** the file behind an address, or null if there is none */
export async function serve(name: string): Promise<{ data: Buffer; type: string } | null> {
  const m = NAME.exec(name); if (!m) return null; const [, base, w, s, ext] = m, type = ext === 'svg' ? 'image/svg+xml' : 'image/webp', web = path.join(dir('web'), `${base}.${ext}`);
  if (!w && !s) return fs.readFile(web).then(data => ({ data, type }), () => null);
  if (ext === 'svg' || (w && !WIDTHS.includes(+w)) || (s && !SOFT.includes(+s))) return null;
  const to = path.join(dir('sizes'), name), have = await fs.readFile(to).catch(() => null); if (have) return { data: have, type };
  if (!(await fs.stat(web).catch(() => null))) return null;
  let job = making.get(name);
  if (!job) { job = (async () => { const i = open(web); const d = await (w ? i.resize({ width: +w, withoutEnlargement: true }).webp({ quality: 88 }) : i.resize({ width: 1600, withoutEnlargement: true }).blur(+s! * 1.1).webp({ quality: 70 })).toBuffer(); await put(to, d); return d; })().finally(() => making.delete(name)); making.set(name, job); }
  return { data: await job, type };
}
