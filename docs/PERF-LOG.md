# Performance log

Record numbers after each finished section (Lighthouse, mobile, production build: `npm run build && npm start`).

| Date | What | Transfer on open | Transfer after full scroll | Home JS (first load) | DOM nodes | Lighthouse perf | LCP | CLS | Notes |
|---|---|---|---|---|---|---|---|---|---|
| 10 Dec 2026 | Prototype (reference) | 9.9 MB | 14 MB | ~1.6 MB incl. three.js | 8,088 | – | – | – | p95 frame 67 ms while scrolling |
| 10 Dec 2026 | This scaffold, static, no motion | 0.23 MB | 1.6 MB | 116 KB | ~560 | – | – | – | all photos via next/image (AVIF/WebP, lazy) |

Budget: Lighthouse ≥ 90 · LCP < 2.5 s · CLS < 0.05 · INP < 200 ms · home JS < 200 KB gz before the walkthrough · p95 frame < 20 ms.
