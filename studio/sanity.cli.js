import { defineCliConfig } from 'sanity/cli';
/* built for the website's own /admin by ../scripts/build-admin.mjs (SANITY_STUDIO_BASEPATH=/admin), or for dao-badran.sanity.studio */
const base = process.env.SANITY_STUDIO_BASEPATH;
export default defineCliConfig({ api: { projectId: process.env.SANITY_STUDIO_PROJECT_ID || '46ozft7i', dataset: 'production' }, deployment: { appId: 'wh6uygjhwyxd6jrnsqleyuzg', autoUpdates: false }, ...(base ? { project: { basePath: base }, vite: c => ({ ...c, base: base + '/' }) } : {}) });
