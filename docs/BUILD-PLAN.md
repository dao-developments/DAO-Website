# Build plan

Work in phases. **Finish and check each section before starting the next**, comparing it side by side with the prototype (`npm run reference`) at 1440×900, 1920×1080, 2560×1080 and 390×844, in English and Arabic. The client asks for a plan before major changes: show the plan for a phase, get a yes, then build.

## Phase 0: ready (done in this pack)
- [x] Next.js 15 (App Router, TypeScript), GSAP + @gsap/react, Lenis, sharp.
- [x] `/en` and `/ar` routes; `<html lang dir>` set per locale; fonts self-hosted through `next/font/local` (Montserrat, Avenir, FF Shamel).
- [x] Design tokens in `src/styles/tokens.css`.
- [x] One smooth-scroll provider: `src/components/motion/SmoothScroll.tsx` (Lenis → ScrollTrigger, reduced motion respected).
- [x] All home content in `content/home.json` (English and Arabic side by side). The other pages' data is in `content/prototype-data.json` + `content/strings.json`; projects are in `content/work*.json`.
- [x] Home page renders every section as static, server-rendered HTML with real content (no motion yet).
- [x] Project pages at `/[locale]/work/[slug]` generated from `content/work.json`.
- [x] `sitemap.xml`, `robots.txt`, metadata per page.
- [x] Images in `public/img` (prototype bundles unpacked); focal points in `content/focus.json`; `FocusImage` component applies them.

## Phase 1: home page, one section at a time
For each section:
1. Match the static layout to the prototype.
2. Add motion from `docs/MOTION-SPEC.md` inside that component only.
3. Check it in both languages and at all four sizes.
4. Run Lighthouse (mobile) and record the numbers in `docs/PERF-LOG.md`.

Order:
1. Header (transparent; hides on scroll down after 48 px, shows on scroll up; dropdowns for About / Work / Insights; language toggle).
2. Hero + statement.
3. Rasem → Grand Mosque crossfade (one component, one pin).
4. Walkthrough as an overlay or route, loaded on demand (`next/dynamic`, `ssr: false`). Port `reference/aga.js` into a React component that disposes the renderer on close.
5. Disciplines.
6. Selected work (Drawn → Built).
7. Honours.
8. Standards.
9. Offices map + footer reveal (the circle opens onto the footer itself).

Then a full-page pass:
- Scroll the whole page top to bottom and back with mouse wheel, trackpad, keyboard (Page Down, arrows, space) and by dragging the scrollbar.
- Use every header link.
- Confirm nothing jumps, overlaps or appears twice.

## Phase 2: the other pages
Who we are (studio, manifesto), Rasem Badran, Expertise, Work (sectors, explorer, project pages), Studios, People, School of Thought, Journal (news, blogs, publications), Careers, Contact. The prototype has all of them; their copy is in `content/strings.json` (keyed by page) and `content/prototype-data.json`.

## Phase 3: content management
Payload CMS 3 inside the same Next.js app (`/admin`), Postgres.
- **Collections:** Projects, Sectors, People, Honours, Offices, Badges, Journal, Careers, Media, Users (admin, editor, SEO).
- **Globals:** Home (hero image, the five or six Selected Work projects, which honours show).
- Turn on Payload localization (en, ar).
- Write a one-off import from the files in `content/`, and from the live WordPress API (`https://www.dao-badran.com/wp-json/wp/v2/portfolio`) for anything missing.

## Phase 4: launch
- 301 redirects from every old WordPress URL (`/portfolio/<slug>/`, `ar.dao-badran.com/...`) to the new pages.
- Structured data: Organization, Project/CreativeWork, Person, BreadcrumbList.
- Room for the SEO agency's GA4 / Tag Manager. PostHog analytics is already in use.
- **Hosting:** the current host (SiteGround) is built for WordPress/PHP. Confirm it can run Node.js before deploying; otherwise use Vercel, a cloud VPS or a Saudi provider.

## Open decisions (ask the client)
1. **"Seven disciplines"**: the number 7 and this grouping are not from dao-badran.com. Options:
   - the practice areas named in the live homepage description;
   - the "For People, By Design" figures;
   - School of Thought principles;
   - all 16 services from the Expertise page.
2. **Walkthrough format:** overlay or its own page (recommended: overlay with its own URL).
3. **Office count:** the site lists Riyadh, Amman, Baghdad (the prototype data also has Beirut in `OF`).
4. **Photos:** 2400 px+ originals for every full-screen use, especially Qasr Al Hokm.

## Definition of done for every section
- Looks like the prototype and follows MOTION-SPEC.
- No console errors. No layout shift when fonts and images load.
- Scrolling in either direction at any speed never shows two sections or two copies of a photo at once.
- Works with reduced motion.
- Lighthouse mobile: Performance ≥ 90, CLS < 0.05.
