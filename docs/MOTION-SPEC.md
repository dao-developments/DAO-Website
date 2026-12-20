# Home page: what the visitor should experience

This is the approved behaviour, section by section, written as the experience rather than as code. Open the prototype next to it (`npm run reference`) to see each one. Where this file and the prototype disagree, this file wins: it already leaves out the prototype's glitches.

**Shared ground:** every home section sits on warm brown `#231d14`. Transitions never show an edge: the outgoing section darkens into the ground while the next one rises out of it.

**Scroll feel:** Lenis smooth scroll. Nothing moves the page by itself except the buttons named below.

**Text and arrows:** no em dashes in any text. Arrows are only the small chevron, never a long line arrow. No orange dashes before section labels.

**Titles:** every section title uses `--t-section` (`clamp(1.7rem, 2.9vw, 3.1rem)`), Montserrat, uppercase, with one keyword in orange.

---

## 1. Hero: "Designing the places that endure."
- Full-screen Royal Art Museum photo. "دار العمران / DAR AL OMRAN" sits in the sky behind the building: the cut-out foreground (`e-ram-fg`) is layered over the words.
- Real birds fly across the sky (small canvas).
- A dark gradient sits at the bottom. There is no scroll button.
- **Intro on load:** photo and foreground settle from scale 1.25 to 1. The Arabic name fades up, a thin rule draws, the Latin name rises letter by letter, then the headline lines slide up.
- **On scroll (pinned about 210%):**
  1. The building softly fades and gently pushes in, revealing the interior photo behind.
  2. The statement card fades in: "For more than four decades…". Its words light up one by one as you scroll.
  3. The interior blurs slightly and dims into the brown ground.
  4. Rasem's section rises.
- **Keep the crop rule:** the whole building, its base and the people stay in frame on every screen shape. The title sits in the sky and shrinks if needed.

## 2. Rasem Badran
- Black and white portrait on the right. Name "RASEM / BADRAN" (Badran in orange), "He draws before he builds.", a short paragraph, four milestones and the link "His story".
- **As it arrives**, the portrait and words come in together; nothing waits on an empty screen. A pen drawing of a building behind him draws itself with the scroll, from the ground up.
- **Changed on 20 Dec 2026 (client):** Our Expertise now follows Rasem directly, and the Grand Mosque is its own section after the selected work, just before Honours. The crossfade below describes the prototype.
- **Then a crossfade to the Grand Mosque**, in one pinned stage:
  - Rasem's content lifts slightly and darkens.
  - The Grand Mosque panel fades in over the same spot.
  - The page rests on it.
  - This is a crossfade inside one section, not two overlapping sections.

## 3. The Grand Mosque of Riyadh (the winning project, 1984)
- Text on the left, never overlapping the photo. The photo is on the right with feathered edges, no hard frame.
- Four facts: 20,000 worshippers · 30,000 m² · 1984–92 · Aga Khan Award 1995.
- Two choices:
  - **"Take the full walkthrough"** glides the page smoothly (about 2.4 s) down into the walkthrough, which starts playing immediately. The page must never jump up first.
  - **"Skip to our disciplines"**, or simply scrolling on without choosing: the walkthrough is passed. In the prototype a dark veil covers a jump. In the rebuild, do it as a smooth glide to the Disciplines section; the walkthrough is not in the scroll path at all.
- **Rebuild recommendation:** make the walkthrough an overlay or a separate route (`/en/work/the-grand-mosque-riyadh/walkthrough`) that opens on the button and closes back to Disciplines. That removes the whole class of "I scrolled into the walkthrough without choosing it" glitches.

## 4. Walkthrough (optional, only when chosen)
- Five steps, each with a caption: Plan → Massing → Structure & services → The built work → A walk through it.
- The 3D mosque (three.js, `public/model/mosque.json`) has a stage indicator (01–05), a coordinates label and a legend (Structure, Water…).
- **Auto-plays** at a brisk pace (about 39 s). Pause/Play and Skip are available; scrolling scrubs it.
- **When it ends**, it fades to the brown ground and glides to Disciplines.
- **Load the 3D code only when chosen.**

## 5. Disciplines ("Seven disciplines.", pending: see BUILD-PLAN open decisions)
- Pinned. One full-screen photo per discipline, crossfading. The big title, description and photo credit change with it.
- A numbered tab row along the bottom shows progress; clicking a tab goes to that discipline.
- Photos must never crop a roofline: use the focal point and the `top` value from `content/focus.json`.
- Above the section, the top of the first photo fades in from the brown.

## 6. Selected work: "Places that endure." (Drawn → Built)
- For each of six projects:
  - The pen sketch draws itself on the brown canvas, then the photo sweeps in through the drawing.
  - No frame and no corner marks; feathered edges.
  - The image aligns with the section title.
- On the side: number, place · years, name, one sentence, "View project".
- The "Drawn / Built" label switches as the sweep happens. A small progress bar shows how many projects remain.
- Pinned for about 0.9 screen heights per project, scrubbed.
- **Performance:** write stroke-dashoffset only when it changes. Animate only the sweep mask, never the feather mask.

## 7. Honours: "Five decades of recognition."
- Warm brown background.
- A photo of the building behind each honour, with feathered edges and a credit.
- A large year rolls in whole digits from honour to honour (1990 … 2026).
- Scroll-driven only: no auto-play.

## 8. Standards & certification
- Background photo (Ministry of Culture, Diriyah), dimmed, with gradients into the brown at the top and bottom.
- Title "Certified to the standards we build by.", one line of body text, then a row of certificate badges.
- **The badge row starts and ends exactly with the title's width** on desktop. Each badge links to the certifier's directory.

## 9. Offices: "Three offices. Twenty countries."
- An SVG map on the right that fades away at its edges (no barrier line). Text on the left never overlaps it.
- Cities listed: Riyadh, Amman, Baghdad. Click a city to focus it on the map.
- Counters: 45+ years, 800+ projects, 20+ countries.
- **The map draws itself while the section is still rising into view**, so it is whole the moment it arrives.
- Then a short pin (about 70%):
  1. The text fades.
  2. The camera dives into Riyadh.
  3. An orange ring expands.
  4. A circle opens from Riyadh onto the Al Rajhi Mosque photo.

## 10. Footer: "Let's build what endures."
- The same Al Rajhi Mosque photo, with offices, emails, Explore links and © line.
- **The text is there the moment the photo is fully open.** A small dark gradient at the very bottom shows the page has ended.
- **Rebuild rule:** the circle reveal should open onto the footer itself (clip-path on the footer as it pins), not onto a second copy of the photo, so the two can never misalign.

---

## Arabic
- `dir="rtl"`. Layouts mirror, chevrons point the other way, and the map feather mirrors.
- FF Shamel for all Arabic text. Never letter-split Arabic words, because it breaks joining.

## Mobile (390×844)
- The same sections, simpler:
  - The Grand Mosque photo sits on top (34vh) and its paragraph is hidden.
  - The Offices text sits above the map.
- Keep every pin shorter on mobile.

## Reduced motion
- No pins or scrubbing; sections appear in place with a simple fade.
- The walkthrough opens as a gallery of its five steps.
