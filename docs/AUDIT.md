# Audit of the prototype (10 Dec 2026)

The prototype in `reference/` is the agreed look and motion. It is **not** the code to keep: it grew by layering fixes on top of fixes, and that is why it glitches and runs heavy. This file says what is wrong, measured, so the rebuild avoids it.

## Measured (home page, Chromium, 1440×900)

| | Prototype | Target for the rebuild |
|---|---|---|
| First load (before scrolling) | **9.9 MB**, 49 requests | under 1.5 MB |
| After scrolling the home page | 14 MB, 63 requests | images load as they come into view |
| 3D library (three.js) | 1.27 MB, loaded and started on page open | loaded only when someone presses "Take the full walkthrough" |
| DOM nodes on open | **8,088** (every page's markup is in one file) | under 1,500 on the home page |
| Scroll-driven triggers on home | 34 | about one per section |
| Frames over 50 ms while wheel-scrolling | 37 to 42 of ~500 (p95 frame 67 ms) | p95 under 20 ms (steady 60 fps) |
| `!important` rules | 138 | none |
| Code | `index.html` 331 KB (all CSS + all pages), `app.js` 229 KB, `aga.js` 56 KB | split per component, home JS under 200 KB gzipped excluding the walkthrough |

Measured in a headless browser with software rendering, so absolute frame times are pessimistic. The comparison still holds.

## Why it glitches (root causes)

1. **Several scroll systems fighting over the same page.** ScrollTrigger pins, plus home-made "holds" that snap the page after you stop scrolling, plus auto-play timers, plus a "wall" that jumps you past the walkthrough, plus a full-screen "veil" used to hide those jumps, plus guards (`__navT`, `lastWheel`) to stop them firing at the wrong moment. Every fix added another system. Most of the reported glitches (being pulled into the walkthrough, "goes up then down", jolts at the Grand Mosque) came from these interacting.
2. **Sections faking continuity by overlapping each other.** The footer sits on top of the offices section with `margin-top: -100vh` and shows a copy of the same photo the offices section reveals. If the two are not perfectly aligned you see two photos at once, which is the doubled-image glitch from 10 Dec. The Grand Mosque page is likewise placed inside the Rasem section to crossfade.
3. **Pin order and pins inside pins.** Triggers were created out of page order, so a custom sort was added; triggers attached to pinned elements computed wrong positions, so numeric offsets were hard-coded.
4. **CSS appended, never replaced.** One `<style>` block where later rules override earlier ones, 138 `!important`s, global class names that collide (`.pl` styled two unrelated things, which caused the cream box behind the Pause button).
5. **One document for every page.** Hash routing (`#home`, `#projects`) means every page's markup is parsed on load, search engines see one URL, and animations for hidden pages are still set up.
6. **Workarounds for the artifact host.** 21 MB of images packed as base64 inside JSON files (`img/ib/*.json`) to stay under a 512-file limit. These are already unpacked into `public/img/ins/` in this repo; don't carry the bundles over.
7. **Heavy images and effects.** Hero photo up to 4800 px (2.7 MB), WebP only, few responsive sizes; animated masks, blur filters and SVG filters running every frame.

## Rules for the rebuild (these come from the causes above)

- **One scroll engine.** Lenis drives ScrollTrigger through `gsap.ticker`. No code moves the page on its own except an explicit button press (menu link, "Take the walkthrough", "Skip"). No snapping after scroll-stop, no timers that scroll.
- **A pause is pin length, not a snap.** If a section should "hold", give its timeline an empty stretch at the end of its pin.
- **Each section owns its own motion.** One component, one `useGSAP` scope, cleaned up on unmount. Components mount in page order, so triggers are created in page order; call `ScrollTrigger.refresh()` once after fonts and the hero image load.
- **No section overlaps another.** A transition happens inside the outgoing section (it fades to the shared ground colour) or inside one shared stage component. No negative margins between sections, no duplicate photos.
- **Scoped styles.** CSS Modules per component; design tokens in `src/styles/tokens.css`; no `!important`.
- **Real pages.** `/en/...` and `/ar/...` routes, server-rendered text, one page per project.
- **Budgets are checked, not hoped for.** Run Lighthouse (mobile) on every section you finish: LCP under 2.5 s, CLS under 0.05, INP under 200 ms, total blocking time under 200 ms. Record frame times while scrolling on a mid-range laptop.
- **Images through `next/image`.** AVIF/WebP, `sizes` set, `priority` only on the hero, focal point from `content/focus.json` as `objectPosition`.
- **The 3D walkthrough is optional weight.** `dynamic(() => import(...), { ssr: false })` when chosen. Until then, show the still photo.
- **`prefers-reduced-motion`**: no pins, no scrubbing; sections simply appear.
