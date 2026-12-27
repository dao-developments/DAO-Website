/* Who may see drafts: a person signed in to /admin (src/lib/admin/auth.ts). Next's own draft cookie only says that the page must not
   come from the kept copies; it opens nothing by itself, and a public page never looks at a cookie. */
import { draftMode } from 'next/headers';
import { cache } from 'react';
import { whoIs } from '../admin/auth';

export const editing = cache(async (): Promise<boolean> => (await draftMode()).isEnabled && !!(await whoIs()));
