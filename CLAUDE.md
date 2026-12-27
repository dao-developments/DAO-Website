# DAO-Badran website (dao-badran.com)

Dar Al Omran (DAO, said as one word, "Dow") is an architecture, engineering and planning firm founded by Dr. Rasem Badran in 1979 (Aga Khan Award 1995). This repo is the production rebuild of the public website, in English and Arabic.

A working prototype already exists and is approved for look and motion. It lives in `reference/` and is the visual reference only: **do not copy its code structure**. Read `docs/AUDIT.md` first to see why.

## Start here
1. `npm install`
2. `npm run dev`: the new site at http://localhost:3000/en (and `/ar`).
3. `npm run reference`: the prototype at http://localhost:8790 (add `?lang=ar`). Keep it open beside the new site.
4. Read, in order:
   - `docs/AUDIT.md`: why the prototype glitches and the rules that follow.
   - `docs/MOTION-SPEC.md`: what each home section must feel like.
   - `docs/BUILD-PLAN.md`: phases, order, open decisions, definition of done.

## Stack
- Next.js 15 App Router, TypeScript, React 19.
- GSAP 3 + ScrollTrigger via `@gsap/react` (`useGSAP`), Lenis smooth scroll.
- `next/image` for every photo.
- CSS Modules per component; tokens in `src/styles/tokens.css`.
- Content: own `/admin` with PostgreSQL (`pg`) in the same app, photos through `sharp`. No outside content service (client, 27 Dec 2026).

## Brand rules (from the client: follow strictly)
- **Colours:** orange `#E98700`, grey `#565656`, ground brown `#231d14` (every home section), ivory `#f5f0e9` for text on dark. **No blue anywhere.**
- **Fonts:** Montserrat for headings, Avenir for body, FF Shamel for all Arabic. All self-hosted in `public/fonts`.
- **No em dashes in any text.**
- **Arrows:** only the small chevron (`<Chevron />`), never a long line arrow.
- **No orange dash** before section labels.
- **Section titles:** all section titles use the same size, `--t-section`. One keyword in orange.
- **Only DAO's own projects** in imagery; every full-screen photo carries a small "Name · City" credit.
- **Wording:** use the live site's wording verbatim. Typos may be corrected but must be listed for the client.
- **Images:** they fill the screen; avoid flat colour blocks. Never crop a building's roofline (focal points in `content/focus.json`, see below).
- **Process:** the client wants a short plan before major changes, and short, clear answers.

## Engineering rules (from the audit: these prevent the prototype's glitches)
- **One scroll engine:** `SmoothScroll` (Lenis driving ScrollTrigger). No code scrolls the page except an explicit button press. No snap-after-stop, no scrolling timers.
- **Section motion lives in its own component**, in one `useGSAP({ scope })`. It is cleaned up automatically. No global selectors.
- **Pauses** are empty time at the end of a pin, never a snap.
- **No section overlaps another** (no negative margins, no duplicated photos). A crossfade between two panels lives inside one component.
- **Load heavy features only when chosen:** the 3D walkthrough loads with `next/dynamic` when the visitor asks for it.
- **Budgets:**
  - Lighthouse mobile performance ≥ 90, LCP < 2.5 s, CLS < 0.05.
  - Home JS under 200 KB gzipped before the walkthrough.
  - Smooth 60 fps scrolling.
- **Animate cheaply:** only `transform`, `opacity` and (sparingly) `clip-path`. No animated `filter: blur` on large images, no animated `mask-image` except one small sweep.
- **Reduced motion:** respect `prefers-reduced-motion` everywhere.
- **Arabic:** never split words into letters.

## Content
- **The content lives in the website's own database** (PostgreSQL) and is edited at `/admin`; see `docs/ADMIN.md`. An empty database is filled from `content/seed.ndjson`. The other files below are the starting copy: edit content in `/admin`, not here.
- `content/old-addresses.txt`: every address of the old websites and where it leads (read by `next.config.ts`).
- `content/home.json`: home page, every string as `{ en, ar }`.
- `content/work.json` (+ `work-ar.json`, `work-tx.json`): 203 projects, 14 sectors.
  - Shape: `{ cats: [[key,label]], p: [{ n, s, c, img, hq?, new?, f?, d? }] }`.
- `content/prototype-data.json`: every data table from the prototype (people, honours, offices, timeline, journal…). Arrays use the prototype's positional shape; `reference/app.js` shows what each field means.
- `content/strings.json`: all fixed copy from the prototype, grouped by page, `{ at, en, ar }`. `at` is where it sat in the prototype's markup.
- `content/focus.json`: `{ "img/path.webp": [fx, fy, top?] }`.
  - `fx`, `fy`: the subject's centre (0–1).
  - `top`: where the building's top edge meets open sky. Crops must not cut above it.
  - `FocusImage` applies it.
- `content/map.json`: the world map used by the Offices section.

## Layout of the code
```
src/app/[locale]/layout.tsx      html lang/dir, fonts, header, smooth scroll
src/app/[locale]/page.tsx        home: assembles the sections in order
src/app/[locale]/work/[slug]/    one page per project
src/components/home/*            one component per home section (+ .module.css)
src/components/motion/*          SmoothScroll, shared motion helpers
src/components/site/*            Header, Footer
src/components/ui/*              FocusImage, Chevron, Html (safe rich text)
src/app/admin/, src/components/admin/   the editor's screens; src/app/admin/api is its only door to the server
src/components/edit/*            click to edit and dragging on the page inside /admin
src/lib/admin/*                  database, sign-in, photos, forms (schema.mjs) and their checks
src/lib/cms/*                    turns the entries into what the pages read
src/lib/*                        i18n, content loaders, focus
reference/                       the prototype (read-only)
docs/                            audit, motion spec, build plan
```

## Testing
- Check each finished section at 1440×900, 1920×1080, 2560×1080 and 390×844, in `/en` and `/ar`, against the prototype.
- Scroll with wheel, trackpad, keyboard and scrollbar, both directions.
- Record Lighthouse numbers in `docs/PERF-LOG.md`.
