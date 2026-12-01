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
