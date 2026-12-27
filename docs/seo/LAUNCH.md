# SEO at launch (dao-badran.com)

Plan approved 16 Dec 2026. Same domain, so no Change of Address in Search Console.

## Built (branch seo-launch)
- `content/old-addresses.txt`: one permanent 301 for each of the 568 URLs in the old sitemaps of www.dao-badran.com and
  ar.dao-badran.com, plus fallbacks. The website forwards them itself (next.config.ts), in one step.
  The old-to-new list for the client is `docs/seo/redirect-map.md`. An address changed in /admin forwards by itself.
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
1. SiteGround: `www.dao-badran.com`, `dao-badran.com` and `ar.dao-badran.com` must all reach this website (domain and DNS record),
   or the Arabic redirects never run. The website sends dao-badran.com to www itself.
2. Search Console (old site): export Pages > Top pages and Links > Top linked pages. Any URL there that is not in
   `docs/seo/old-urls-*.txt` (PDFs under /wp-content, images) needs a rule or can be left to 404.
3. Close any job that is no longer open: its JobPosting must not stay live.
4. Done 16 Dec: the three financial statement PDFs now live in public/docs; their old /wp-content/uploads URLs redirect there.
   Baghdad hours (7 days, 09:00 to 17:00) and the Beirut line in llms.txt kept as on the old site, at the client's request.

## Launch day
1. After DNS switches, test redirects on the live domain: every line of `content/old-addresses.txt` should answer 301 to a 200 page.
2. Search Console: Sitemaps > submit `https://www.dao-badran.com/sitemap.xml` (remove the old `sitemap_index.xml`).
3. URL Inspection > Request indexing for /en, /ar, /en/work, /en/about, /en/contact, /en/awards.
4. Rich Results test on https://www.dao-badran.com/en and /en/contact.

## After
- Watch Pages (Not found 404) and Enhancements weekly for 4 weeks; add a redirect for any old URL that shows up.
- Keep `content/old-addresses.txt` for good.
