/* Builds the editor (studio/) into public/admin, so that it opens at /admin on the website itself. Runs before every build of the
   site (npm run build). SKIP_ADMIN=1 leaves out this step. */
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

if (process.env.SKIP_ADMIN) { console.log('editor: skipped (SKIP_ADMIN)'); process.exit(0); }
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), studio = path.join(root, 'studio'), out = path.join(root, 'public', 'admin');
const run = c => execSync(c, { cwd: studio, stdio: 'inherit', env: { ...process.env, NODE_ENV: 'production', SANITY_STUDIO_BASEPATH: '/admin', NODE_OPTIONS: '--max-old-space-size=4096' } });
if (!fs.existsSync(path.join(studio, 'node_modules', 'sanity'))) run('npm ci --include=dev --no-audit --no-fund');
run('npx sanity build -y ./dist');
fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(path.join(studio, 'dist'), out, { recursive: true });
/* Sanity writes its icons' addresses without the folder */
fs.writeFileSync(path.join(out, 'index.html'), fs.readFileSync(path.join(out, 'index.html'), 'utf8').replaceAll('"/static/', '"/admin/static/'));
/* every address the page names must exist, or the editor would open as a blank page */
const html = fs.readFileSync(path.join(out, 'index.html'), 'utf8'), missing = [...html.matchAll(/(?:src|href)="(\/[^"]+)"/g)].map(m => m[1]).filter(u => !u.startsWith('/admin/') || !fs.existsSync(path.join(root, 'public', u)));
if (missing.length) { console.error('editor: files named in index.html are missing:', missing); process.exit(1); }
console.log('editor: ready in public/admin');
