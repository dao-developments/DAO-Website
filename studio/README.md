# The editor (Sanity)
- Address: https://dao-badran.sanity.studio (the site sends /admin there). Project `46ozft7i`, dataset `production`.
- The site reads everything from it (`src/lib/cms`). `content/*.json` is the starting copy: it is used when a page's text has not been changed, and by `CMS_OFF=1`. **A content change must be made in the editor, not in `content/`.**
- Publishing calls `/api/revalidate` on the site: the pages are remade on their next visit, with no new build.
- Preview needs `SANITY_READ_TOKEN` (a Viewer token) in the site's environment. Never commit it.
- Put a new version of the editor online: `npm install`, then `npm run deploy` here (needs `sanity login`).
- A new text in a page's code: use `tx(en, ar, l)`, a new photo `pic(path)`, then `scripts/record.mjs` and `scripts/fixed.mjs` list them for the editor.
- Checks: `scripts/roundtrip.mjs` (nothing is lost in either direction), `scripts/check-schema.mjs` (every field has a form).
