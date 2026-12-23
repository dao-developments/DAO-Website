import { defineCliConfig } from 'sanity/cli';
export default defineCliConfig({ api: { projectId: process.env.SANITY_STUDIO_PROJECT_ID || '46ozft7i', dataset: 'production' }, deployment: { appId: 'wh6uygjhwyxd6jrnsqleyuzg' } });
