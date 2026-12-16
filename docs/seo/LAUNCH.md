# SEO at launch (dao-badran.com)

Plan approved 16 Dec 2026. Same domain, so no Change of Address in Search Console.

## Built (branch seo-launch)
- `public/_redirects`: one permanent 301 for each of the 568 URLs in the old sitemaps of www.dao-badran.com and
  ar.dao-badran.com, plus fallbacks. Made by `node scripts/build-redirects.mjs` from `docs/seo/old-urls-*.txt`;
  the old-to-new list for the client is `docs/seo/redirect-map.md`. Rerun after adding projects, posts or jobs.
- `/` to `/en` is permanent (next.config.ts).
- Every page: canonical, hreflang en / ar / x-default (`src/lib/seo.ts`, `alt()`); the sitemap lists both languages.
- Structured data (`src/lib/seo.ts`): company, website and three offices on the home page; the offices on Contact;
  CreativeWork on projects; NewsArticle / BlogPosting on posts; JobPosting on jobs; breadcrumbs on these and Awards.
  Checked in Google's Rich Results test (code input): Organization, Local businesses, Breadcrumbs and Job Postings valid.
- New Awards page (/en/awards, /ar/awards), linked from the home honours; the 24 old award URLs point to it.
- From the old WordPress databases (16 Dec; the .sql files stay out of the repo, they hold user data):
  - Yoast search titles and descriptions for 12 pages, 44 posts and 5 projects: `content/seo.json`, used by `pageMeta()`.
  - The 49 redirects the old sites had set in Yoast: `docs/seo/wp-redirects.json`, followed to their new page.
  - Old URLs with visits in WP Statistics but not in the sitemaps (expired jobs, renamed projects): covered by rules or fallbacks.
  - `public/llms.txt`, the old site's file for AI search, with the new links.

## Before launch
1. Netlify: add `ar.dao-badran.com` to the site as a domain alias (and its DNS record), or the Arabic redirects never run.
   Primary domain `www.dao-badran.com`; Netlify sends dao-badran.com to it.
2. Search Console (old site): export Pages > Top pages and Links > Top linked pages. Any URL there that is not in
   `docs/seo/old-urls-*.txt` (PDFs under /wp-content, images) needs a rule or can be left to 404.
3. Close any job that is no longer open: its JobPosting must not stay live.
4. Three financial statement PDFs (2022, 2023, 2024 Arabic) are still linked from the old server's /wp-content/uploads.
   Copy them into the new site and point the links and old URLs at them, or they break when WordPress goes.
5. Opening hours: the old Yoast Local data has the Baghdad office open 7 days, 09:00 to 17:00. Confirm with the client.

## Launch day
1. After DNS switches, test redirects on the live domain: every line of `public/_redirects` should answer 301 to a 200 page.
2. Search Console: Sitemaps > submit `https://www.dao-badran.com/sitemap.xml` (remove the old `sitemap_index.xml`).
3. URL Inspection > Request indexing for /en, /ar, /en/work, /en/about, /en/contact, /en/awards.
4. Rich Results test on https://www.dao-badran.com/en and /en/contact.

## After
- Watch Pages (Not found 404) and Enhancements weekly for 4 weeks; add a redirect for any old URL that shows up.
- Keep `_redirects` for good.
