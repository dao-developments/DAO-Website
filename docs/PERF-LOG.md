# Performance log

Record numbers after each finished section (Lighthouse, mobile, production build: `npm run build && npm start`).

| Date | What | Transfer on open | Transfer after full scroll | Home JS (first load) | DOM nodes | Lighthouse perf | LCP | CLS | Notes |
|---|---|---|---|---|---|---|---|---|---|
| 10 Dec 2026 | Prototype (reference) | 9.9 MB | 14 MB | ~1.6 MB incl. three.js | 8,088 | – | – | – | p95 frame 67 ms while scrolling |
| 10 Dec 2026 | This scaffold, static, no motion | 0.23 MB | 1.6 MB | 116 KB | ~560 | – | – | – | all photos via next/image (AVIF/WebP, lazy) |
| 10 Dec 2026 | Step 1: header + phone menu | 1.24 MB (Lighthouse total, en) | – | 115 KB | 597 | 62 en / 70 ar | 7.3 s en / 5.9 s ar | 0.001 / 0.003 | TBT 90 / 50 ms. Header itself adds no layout shift and no extra JS weight. The slow LCP is the hero h1 waiting on render (93% render delay): a 346 KB home HTML (the offices map paths are sent twice, as HTML and RSC data) and 3 x 79 KB font files. Fix in step 2 (hero) and step 9 (map). This machine's Kaspersky injects a 132 KB script into every page; blocking it gives 65 / 6.8 s. |

Budget: Lighthouse ≥ 90 · LCP < 2.5 s · CLS < 0.05 · INP < 200 ms · home JS < 200 KB gz before the walkthrough · p95 frame < 20 ms.
