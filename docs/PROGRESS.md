# Progress log

Build order from the brief: (1) skeleton + tokens + static sections,
(2) case studies, (3) hero sort animation, (4) motion pass,
(5) polish and checks. One commit per stage.

## Stage 1: skeleton, tokens, static sections (2026-12-01)

Done: every home section with the brief's copy, light and dark tokens,
working filter chips (no animation yet), screenshots of the live sites.

Design choices made along the way:

- **Astro 5, not 7.** `npm i astro` installs 7.x now. The brief says
  Astro 5, so it's pinned to 5.18 with the matching integrations
  (`@astrojs/react` 4, `@astrojs/mdx` 4).
- **Dark mode follows the system setting.** There's no toggle, because
  the brief's nav lists exact items. The CSS also honours
  `data-theme="light|dark"` on `<html>` in case a toggle is wanted later.
- **Blue as text only at display size.** `#2F5BEA` on the dark
  background is 3.36:1, which passes WCAG only for large text. Blue text
  is limited to the hero surname and the contact headline. Small text is
  ink, body or muted, which are all at least 6.4:1 in both themes.
  White on blue is 5.52:1.
- **Grid spans.** Cards go in rows of two (7 + 5). A big card takes the
  7 when its row partner isn't big. A card left alone in the last row
  gets 7, or 12 if it's the only result. This keeps MarketLens and
  Coppell in 7-wide slots under every filter.
- **SwifTrade card meta.** The brief gave no meta row for it. I used
  "SwifTrade · Internship / Python · AWS", taken from the resume-level
  facts (Python system, deployed on AWS). Nothing beyond that.
- **Screenshots.** The DSA Visualizer card had no image in the brief, so
  it uses a real capture of the live site. Coppell and DSA were captured
  at 1440×900 @2x and cropped to the top 16:10. The Coppell capture
  pushes the site's "Guest Credentials" toast out of frame so it isn't
  republished. MarketLens images come unmodified from
  `aisutd/marketlens/docs/screenshots`.
- **Vehicle placeholder** is a plain dashed box ("Clip coming soon"),
  not hatching, because hatching would need a CSS gradient.
- **Hero bars are static** for now (a fixed starting order). Shuffle and
  Sort are rendered `disabled` until stage 3 wires them up.

Open questions for Bagee:

- The DSA capture shows the tree player still empty (headless Chrome
  catches it before the animation draws). A hand-taken screenshot would
  be better. (Retaken 2026-12-21 at the run's last frame; see below.)

## DSA Visualizer is now Treewidth (2026-12-01)

The brief's facts (17 algorithms, 270 tests) predate the repo's
current state. Bagee asked me to check and decide. Measured at
bagee0108/DSA-Visualizer `bd48036` (2026-10-18):

- **Name.** The product was renamed "Treewidth" in that commit. The
  card title is Treewidth, and the text opens "A DSA visualizer" so the
  familiar term still appears.
- **30 algorithms**, counted as `register()` calls in
  `src/algorithms/index.ts`: 7 array, 8 tree, 8 graph, 4 DP, 1 string,
  2 backtracking. The live site's "33 levels" counts learning-path
  levels, not algorithms.
- **607 tests** in 63 files. `vitest run --testTimeout=60000` passes all
  607. At vitest's default 5 s timeout, 3–4 heavy graph and Sudoku
  tests time out under parallel load. The failing set changed between
  runs, so this is contention, not broken logic, but the repo's own
  `npm test` isn't reliably green on this machine. The fix belongs in
  that repo (a longer timeout for those suites).
- These numbers are hard-coded, so they'll go stale as Treewidth grows.
  Recheck them before applications go out.

## Resume: web version on the site (2026-12-01)

Bagee keeps two versions of the resume. Only the web version is in
this repo, as `public/resume.pdf`. Both are made from the same source
.docx (kept outside the repo, untouched): a copy is edited through Word
and exported to PDF.

- **Both versions.** The project is listed as "Treewidth (DSA
  visualizer, personal project)", with 30 algorithms and 607 tests,
  matching the site. The Coppell GitHub link pointed at the repo's old
  name, which only worked through GitHub's rename redirect. It now
  points at `bagee0108/Coppell-Community-Hub`.
- **Web version.**
  - Location is city and state only.
  - Work authorization reads "Authorized to work in the US, no
    sponsorship needed".
  - SwifTrade is cut to three resume-level bullets that match the
    site: the reply-drafting system with the 75% figure, reply time
    from 18–24 hours to under 6, and the portal chatbot on AWS. No
    vendor, API or model names, volumes or pipeline details.
  - Badminton is removed, matching the site.
  - The text was checked against the confidential details listed in
    the brief. The PDF metadata has no author or title.
- **Application version.** It stays out of this repo, because it
  carries the full SwifTrade detail.
- **Typeface.** The PDF renders in Calibri, the font the .docx names.
  Older PDFs came from LibreOffice, which substituted Carlito.
- One page, about 310 KB, because Word embeds more of the font than
  LibreOffice did.

## Stage 2: case studies (2026-12-01)

Done: `/work/marketlens`, `/work/treewidth` and
`/work/coppell-community-hub`, built from MDX files in a `work` content
collection (`src/content/work/`) through one template
(`src/pages/work/[slug].astro`). Each page has the label, heading, meta
row, full-width screenshot, numbered sections and a "Next case study"
link. The chain runs MarketLens → Treewidth → Coppell → MarketLens.

Design choices made along the way:

- **Coppell card stack fixed first** (own commit). The brief said
  "React · Firebase · Tailwind", but the repo has no Tailwind: its
  README says plain hand-written CSS, and package.json has no
  tailwindcss. The card now reads "React · Firebase · Vite".
- **Step boxes light up on click only, for now.** The five MarketLens
  steps are buttons. The current one is blue and carries
  `aria-current="step"`. Enter, Space and click all work, and every
  step's text stays visible whatever is highlighted. The ScrollTrigger
  pin that advances them on scroll belongs to the motion pass (stage 4),
  because that's when GSAP comes in.
- **Treewidth and Coppell cards keep their live-site links**, as the
  brief says, and gain a small "Case study →" link in the card footer.
  It's a separate tab stop, so the card's focus ring now only shows for
  the main card link.
- **Treewidth facts come from the released version.** Its `origin/main`
  is still `bd48036`, where the site's 30 algorithms and 607 tests were
  measured. Its `dev` branch now registers 33 algorithms, unreleased, so
  the site stays at 30 until that ships. The case study uses only
  facts that are the same in both READMEs, apart from the graph editor:
  the released version doesn't have one, so the Limits section says
  graphs come from presets or a typed edge list.
- **Coppell's "What I did" is "Under the hood".** The brief says only
  that Bagee was lead dev and wrote most of the code, and the repo's
  README credits the whole team. So the section states that once and
  then lists decisions in the code (theme before React mounts, service
  worker, per-route code splitting) without saying who wrote each one.
- **Coppell screenshot.** It uses only the resource directory from the
  repo's `docs/screenshots`. The forum shot shows member and topic
  counts that look like demo data, and the events shot uses photos of
  unknown origin, so neither is republished.
- **MarketLens screenshots** (`opportunity-score.png`,
  `forecasting.png`) are byte-identical to `aisutd/marketlens`
  `docs/screenshots`. "140+ commits" checks out: GitHub's contributor
  count is 144.
- **Meta-row URLs wrap only after a dot or slash** (`<wbr>`), and meta
  links get a 44px hit area.

Checked: `npm run build` (astro check: 0 errors, 0 warnings, 0 hints).
Headless Chrome on the preview build: all three pages at 375, 768 and
1440 in light and dark, with no horizontal overflow at any of the 18
sizes. Keyboard walk: every stop on a case page has a visible ring and
is at least 44px tall. Enter and Space both move the current step.
Not checked yet: Lighthouse, which is in the polish stage (5).

## Stage 3: hero sort animation (2026-12-01)

Done: the hero bars are a live bubble sort (`src/components/SortBars.tsx`,
a React island loaded with `client:idle`). It auto-sorts 0.7 s after
load. The pair being compared is blue and sorted bars go ink. The
caption counts "pass X of 23", and Shuffle and Sort work. Bars lean
toward the cursor while it's over the hero.

Design choices made along the way:

- **Bars move, never resize.** Bar k always has height k + 1 and is
  placed with `translate`, so swaps and the lean (`rotate`) animate only
  transforms. The server renders the same fixed starting order as the
  client, so hydration changes nothing: bar geometry measured with the
  island's JS blocked and after hydration is identical.
- **All 23 passes, no early exit.** The caption says "of 23", so the
  sort always runs every pass, which takes about 17 s. An early exit
  would stop on a pass number the caption doesn't promise.
- **A swap glides for one tick (60 ms, linear), not 200 ms or more.**
  This departs from the brief's 200–700 ms duration rule, on purpose.
  That rule fits UI motion. Here a 200 ms ease-out glide made a bubbling
  bar trail its real position, so the two blue bars didn't look
  adjacent. Measured over 3 s of sorting (182 frames), the on-screen gap
  between the compared bars was median 2.31 slots and max 3.31 with the
  200 ms glide, against median 1.44 and max 2.17 with the 60 ms linear
  glide. The lean still uses a 300 ms ease-out.
- **Sort is `aria-disabled`, not `disabled`, while running or sorted.**
  It stays focusable, so a keyboard user who presses it doesn't lose
  focus to the page.
- **Shuffle goes back to idle** (pass 0) and doesn't start sorting.
  Pressing Sort starts it.
- **Reduced motion:** no auto-sort and no transitions. Sort jumps
  straight to the sorted state.
- **Lean** only for a fine pointer that can hover, and only with motion
  allowed. It tilts up to 3° toward the cursor and goes back to 0 when
  the cursor leaves the hero.
- **Pauses** while the figure is off screen or the tab is hidden.
- **JS budget.** The home page now loads 72.9 KB gzipped (React and
  react-dom 66.8 KB, the island 2.1 KB), counted as gzip -9 of
  `dist/_astro/*.js`. That's under the brief's 150 KB, if the limit
  means transfer size. Raw, it's 220 KB. Stage 4 has to fit GSAP,
  ScrollTrigger, SplitText, Lenis and Motion into the remaining 77 KB,
  which looks tight. See the open question below.

Checked in headless Chrome on the preview build: a full run ends with
heights 1–24 in order, all ink, and the caption at "pass 23 of 23". The
sort pauses when scrolled away. Shuffle resets to pass 0, and Sort
restarts. Reduced motion gives no auto-sort, Sort jumps to done, and
transitions are 0 s. The lean is -3° with the cursor at the left of the
hero, 3° at the right, and back to 0 after leaving. Keyboard: Shuffle
and Sort are 44 px with a focus ring, and Enter and Space both work.
The home page has no horizontal overflow at 375, 768 or 1440 in either
theme.

Open question for Bagee:

- **Is the 150 KB JS budget gzipped or raw?** If raw, React alone breaks
  it. If gzipped, GSAP, ScrollTrigger, SplitText, Lenis and Motion
  probably still don't all fit in 77 KB. The way out is to drop Motion
  and do the card reflow (FLIP) and hover with GSAP, which is already
  loaded. I'd rather decide that before stage 4.

## Paused after stage 3 (2026-12-02)

Bagee asked to stop here. State when stopped:

- `dev` is at the stage 3 commit plus this note. `origin/dev` is one
  stage behind (it has stages 1–2). Local `main` has stages 1–2 merged.
  `origin/main` is still at `8a318bb`. Nothing has been pushed since
  stage 2.
- Nothing is parked: no stashes, no side branches, no uncommitted work.
- Dev server note: a `npm run dev` started before the hero island
  existed served a stale Vite dependency cache. You'd see "504 Outdated
  Optimize Dep", then "Cannot read properties of null (reading
  'useReducer')", and the bars wouldn't move. A fresh
  `npm run dev -- --force` fixes it, and plain `npm run dev` works after
  that. The code was fine, and the production build was never
  affected.

Next:

1. Answer the JS budget question above: is the 150 KB gzipped or raw,
   and should stage 4 drop Motion for GSAP?
2. Stage 4, the motion pass: Lenis synced to GSAP's ticker, SplitText
   heading reveals, card stagger, timeline draw, pinned MarketLens
   steps on scroll (the `data-step` hooks are ready), hover lift and
   magnetic buttons, page transitions, and reduced-motion fallbacks.
3. Stage 5: polish and checks. Lighthouse, OG image, favicon (its 404
   shows in the dev console now), sitemap.

## Launch fixes from the review list (2026-12-21)

A review of the live site (still `8a318bb`) listed nine fixes. The
MarketLens case study and the hero sort were already done on `dev`
(f121b48, 38b495f). Bagee decided the rest:

- **Treewidth link** is `treewidth.vercel.app` on the card and in the
  case study's meta row. PR 1 changes only the card on `main`, because
  the case study doesn't exist there yet.
- **Footer** reads "Built with Astro · deployed on Vercel". GSAP and
  Lenis aren't in the site, so they're no longer named. If the motion
  pass happens later, the 150 KB budget is gzipped.
- **Vehicle Dynamics card removed** until there's a clip. It was the
  only C++ project, so the C++ filter chip went with it (an empty
  filter would show nothing), along with the unused placeholder visual.
  It comes back when the card does.
- **`site` is `https://bageerathan.vercel.app`**, the free Vercel
  address, so `@astrojs/sitemap` (already installed) and canonical
  tags are generated. That address answers 404 today: the Vercel
  project has to be named `bageerathan` for it to be right. Change
  `site` in `astro.config.mjs` when a custom domain comes.
- **Resume** is the new web version (MarketLens, AIS, FastAPI,
  XGBoost). Checked against the web-version rules above: city and
  state only, the authorization wording, three SwifTrade bullets with
  no vendors or volumes, 30 algorithms and 607 tests, no Tailwind for
  Coppell, no badminton, one page, author "Un-named". Two differences
  from last time: it came from LibreOffice 24.2, not Word, so the font
  is likely Carlito again; and its Coppell GitHub link is back on the
  old name `Webmaster-25-26`, which works only through GitHub's
  redirect. It also adds the UTD GPA (3.934).

Checked: `npm run build` (0 errors, 0 warnings, 0 hints). Headless
Chrome on the preview build: home at 375, 768 and 1440 in both themes
has no horizontal overflow and 4 cards in 7|5 then 5|7 rows; filters
give AI 2 cards (7|5), Web 3 (7|5, 7). Sitemap lists the 4 pages and
each page carries its canonical. `/resume.pdf` serves the new file.

Still open: favicon and OG image (stage 5), the Treewidth screenshot.
(Both done since: see the next two sections.)

## Favicon and link preview (2026-12-21)

Done: `favicon.svg`, `favicon.ico` (32 px), `apple-touch-icon.png`
(180 px) and `og.png` (1200×630) in `public/`, with icon links and
Open Graph / Twitter tags in the base layout.

Design choices made along the way:

- **The mark is the hero's sort, reduced to four bars.** Three ascending
  ink bars and a tallest one in accent blue, on the light background.
  It has its own background square, so it reads on light and dark tabs
  alike and needs no dark variant. No letters, because a webfont can't
  load inside a favicon.
- **The share image is the hero in miniature:** the mono label, the name
  with the surname in blue italic (blue text at display size only, as
  everywhere), and bars mid-sort: the last three in place in ink, one
  pair compared in blue, the rest muted. Light theme only, since link
  previews have no dark mode.
- **One share image for every page.** The case studies keep their own
  title and description in the tags. Per-page images (their hero
  screenshots) would be a later step if wanted.
- **Rendered, not drawn by hand.** `scripts/brand/render.mjs` drives the
  installed Chrome over the DevTools protocol with Node's built-in
  fetch and WebSocket, so no dependency is added. It renders
  `scripts/brand/og.html` and the favicon SVG. The `.ico` is a 32 px PNG
  inside an ICO header (valid since Windows Vista). Rerun it after
  changing either source.
- `og:image` and `og:url` are absolute, built from `site`, so they
  follow the domain when it changes.

Checked: `npm run build` (0 errors, 0 warnings, 0 hints). Headless
Chrome on the preview build loaded all 4 pages with no request at 400
or above and no failed request; the earlier favicon 404 is gone, and
Chrome uses the SVG icon. All four files serve 200 with the right
content type. Not checked: how LinkedIn, Slack or iMessage actually
render the preview. That needs the site deployed; LinkedIn's Post
Inspector will show it once it is.

## Treewidth screenshot retaken (2026-12-21)

The old capture caught the hero player at frame 1 of 29 with an empty
tree, and the path rail below it not yet drawn. The new one is taken
the same way (headless Chrome, 1440×900 at 2×, dark theme, live site at
treewidth.vercel.app) but waits until the counter reads "frame 29 /
29": a finished AVL run with 20 at the root and 10 and 30 below it, and
the caption "Done: 3 nodes, height 2, 2 rotation(s)". The player plays
at about 2 frames a second and loops, so the capture polls the counter
every 100 ms. The alt text on the card and the case study now
describes the finished tree.

Checked: build clean; the card and the case study page at 1440 in
both themes show the new image with the new alt text.

## Where this leaves the launch list (2026-12-21)

All nine items are done on `dev` except what needs Bagee:

- **Push and deploy.** `dev` is ahead of `origin/dev` by stage 3 and
  everything since. Nothing is pushed. Merging to `main` and deploying
  are Bagee's call.
- **Vercel project name** must be `bageerathan` for `site` to be right.
- **PR 1** (Treewidth link on `main`) is still open.
- **Resume .docx:** the Coppell GitHub link should be
  `bagee0108/Coppell-Community-Hub`, and exporting from Word brings
  Calibri back.
- **Link previews** can only be checked once deployed (LinkedIn Post
  Inspector).
- Optional: per-page share images for the case studies (their hero
  screenshots), and the motion pass (GSAP + Lenis, budget gzipped).

## Stage 4: motion pass (2026-12-21)

Bagee said go. Added two dependencies, `gsap` 3.15.1 (SplitText and Flip
are in the free package now) and `lenis` 1.3.32. Motion (the library) is
dropped as planned: GSAP covers the card reflow.

Done, all in `src/scripts/motion.ts` unless noted:

- **Lenis smooth scrolling**, on GSAP's ticker so ScrollTrigger reads the
  same frame. Touch scrolling stays native. Same-page anchors (nav, "See
  the work", skip link) glide through Lenis, push the hash and move focus
  to the target, like a native jump.
- **Heading reveals:** section headings rise line by line from a mask
  (SplitText, 700 ms, 80 ms stagger). SplitText keeps the heading's
  accessible name as `aria-label`; section `aria-labelledby` still reads
  "Selected work" and so on.
- **Fade-up reveals** for project cards, result tiles and experience
  entries (600 ms, 80 ms stagger, in batches as they enter).
- **Timeline** line draws down, scrubbed to scroll.
- **MarketLens steps** (≥1024 px, where all five share a row): the
  section holds in the middle of the viewport for 1.75 screens of scroll
  while the current step walks 1→5. Clicking still works.
- **Filter reflow** with Flip in `Work.astro`: cards glide to their new
  slots in 500 ms; cards that leave or arrive fade.
- **Hover lift** on cards (4 px, CSS) and **magnetic buttons** (up to
  6×4 px toward the cursor, fine pointers only).
- **Page transitions** through the browser's cross-document View
  Transitions (CSS only, no router): old page fades out in 200 ms, new
  one fades up in 350 ms, the nav stays put. Chrome/Edge 126+ and Safari
  18.2+; other browsers navigate as before.
- The footer names GSAP and Lenis again, now that they're true.

Design choices made along the way:

- **Nothing is hidden up front.** Reveals only touch elements that start
  below the fold, and only once this script runs, so the page is
  complete without JS and there's no flash on load. They animate opacity
  and transform, never visibility, so content waiting to reveal stays
  focusable: tabbing to it scrolls it in and reveals it.
- **Reduced motion gets a static page.** Everything is inside
  `gsap.matchMedia`, so it isn't built at all (and is torn down if the
  setting changes while the page is open). The filter applies instantly
  and the view transition and hover lift are behind the same media query.
- **The pin holds the whole section, centred, not the steps row.** The
  row alone floated in an empty screen without its heading. Pin spacing
  is forced on: the case page's sections sit in a flex column, where
  ScrollTrigger turns it off by default and the next section scrolled
  underneath the pinned one (seen in screenshots, fixed).
- **Anchors use Lenis' own scroll-margin handling.** Adding the margin by
  hand landed `#work` at 48 px instead of the native 24.
- **Durations stay inside the brief's 200–700 ms**, except the scrubbed
  timeline, which follows the scroll.

JS budget (gzip -9 of the JS files Chrome actually requests): home
136.1 KB, up from 72.9 KB (React 65.4, GSAP core 27.2, motion module
with ScrollTrigger, SplitText and Lenis 28.5, Flip in the filter chunk
10.0, the hero island 2.0, the Astro island runtime 3.1). Case pages
55.7 KB. Under the 150 KB budget, read as gzipped, with 13.9 KB left on
the home page.

Checked in headless Chrome on the preview build (1440×900 unless
noted), 17 scripted checks, all passing: nothing on screen is hidden at
load and 7 below-fold elements wait; a wheel scroll to the bottom leaves
every reveal at full opacity, all 4 headings split with every line
settled, the timeline at scaleY 1, and no horizontal overflow; "See the
work" lands `#work` at 24 px with focus on it and the hash set; AI, Web
and All filters end on the right spans with no inline position,
transform or opacity left; focusing a below-fold card scrolls it in and
reveals it; the steps walk 1→5 (also at 1024×768 and 1920×1080, section
held still while they do); at 768 there is no pin and the step stays
put; reduced motion has no Lenis, nothing hidden, no split, no inline
styles and an instant filter. Magnetic pull is 6×4 px and returns to 0;
none under reduced motion. A link to a case study fires a view
transition (`pageswap` has one), and doesn't under reduced motion.
Keyboard walk: 22 stops on home and 15 on MarketLens, each scrolled into
view, fully visible (the hero's Sort at 50% while it runs is by design)
and with a focus ring. No console errors or warnings. Screenshots of the
pinned steps at 1024, 1440 and 1920, light and dark.

Not checked: Safari and Firefox (no browsers for them here), real
touch devices, and Lighthouse.

## Stage 5: polish and checks (2026-12-21)

Favicon and link-preview image were already done (`8a28489`). This
stage added the last two pieces and ran Lighthouse for the first time.

- **robots.txt**, built from `site` in `astro.config.mjs`
  (`src/pages/robots.txt.ts`) so the sitemap address follows the domain
  when it changes. The sitemap itself was already right: home and the
  three case studies.
- **Fonts are self-hosted.** Bagee chose this over keeping Google's
  stylesheet. Astro's built-in fonts API (`experimental.fonts`, no new
  package) downloads the same families, weights and styles at build
  time and serves them from the site, with metric-matched fallbacks.
  Only body text (Plex Sans 400) and headings (Instrument Serif 400)
  are preloaded, latin subset. The `--font-sans/serif/mono` tokens now
  point at the generated variables. `scripts/brand/og.html` still uses
  Google's stylesheet; it only renders the share image.

Lighthouse 12 (run with `npx`, not saved to the project, as Bagee
chose) on the preview build. Mobile is the default Moto G emulation,
three runs per page; desktop one run:

| Page | Mobile perf before | Mobile perf after | Desktop before → after |
| --- | --- | --- | --- |
| Home | 95 | 96, 98, 98 | 100 → 100 |
| MarketLens | 92 | 98, 98, 98 | 99 → 100 |
| Coppell | 92 | 98, 99, 99 | 95 → 100 |
| Treewidth | 92 | 98, 99, 99 | 99 → 100 |

Mobile first paint went from 2.4–2.7 s to 1.4–1.7 s. The Google
stylesheet cost about 0.8 s of render-blocking; the only blocking file
left is the site's own 6 KB CSS. Accessibility, Best Practices and SEO
are 100 on every page, before and after.

Lighthouse flags left on purpose:

- **Unused JS, 34 KB:** the React runtime for the hero island.
- **Images "larger than needed":** they already have `srcset`/`sizes`;
  at the test phone's 2.6× density the 800 px file is the right pick
  for a 400 px slot. Lighthouse compares against CSS pixels.
- **bfcache on MarketLens:** "not actionable" (memory pressure in the
  test browser).

Checked in headless Chrome on the preview build, home and MarketLens,
light and dark, at 1440 and 390: headings in Instrument Serif and body
in Plex Sans, no request to Google, no console errors or 4xx, no
horizontal overflow; screenshots look as before. Keyboard walk at 1440:
MarketLens 15 stops as in stage 4. Home counted 23 against stage 4's 22,
with a different script; the change only touches `<head>` and CSS
variables, so this is a counting difference, not a new stop. My script
read the cards as missing a focus ring because the ring is drawn on the
card (`.project:has(...)`), not the link; it is there.

Not checked: Safari and Firefox, real devices, and Lighthouse on the
deployed site (needs a deploy).
