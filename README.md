# portfolio

Personal site of Bageerathan Saravanakumar. Astro 5 with React islands,
TypeScript (strictest), Tailwind CSS v4.

## Run it

Needs Node 20 or newer.

```sh
npm install
npm run dev       # http://localhost:4321
npm run build     # astro check (types) + static build into dist/
npm run preview   # serve dist/ locally
```

## Where things live

- `src/data/site.ts` holds all the copy: projects, experience, toolbox,
  links. Edit text there, not in components.
- `src/styles/global.css` holds the colour tokens (light and dark) and
  the few shared component classes (`.btn`, `.label`, `.grow-line`).
- `src/assets/work/` holds the project screenshots. Astro converts them
  to responsive WebP at build time.
- `src/content/work/` holds the case studies, one MDX file each. The file
  name is the URL (`/work/<name>`) and `order` sets the "Next case
  study" chain. The page template is `src/pages/work/[slug].astro`.
- `src/lib/spans.ts` holds the 7/5 column rule for the project grid,
  shared by the server render and the filter script.

## Deploy (Vercel)

The site is fully static. In Vercel, import the repo. The framework
preset "Astro" fills in the build command (`npm run build`) and output
directory (`dist`). No environment variables are needed.

## Resume

`public/resume.pdf` is the **web version** of the resume. It differs from
the application version on purpose: city only (no ZIP), "Authorized to
work in the US, no sponsorship needed", and SwifTrade cut to the
resume-level facts the site uses, because that work is confidential.
Never replace it with the application version. Both are generated from
the source .docx; see docs/PROGRESS.md.

## TODO

- Add a clip of the Vehicle Dynamics Simulation (card shows a placeholder).
