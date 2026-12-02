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
  be better.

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
