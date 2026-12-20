# cami98735264.github.io

Personal portfolio of **Cristián Camilo Rodríguez Montealegre**, Full Stack Developer
(Colombia, remote). Live at <https://cami98735264.github.io> — Spanish at `/`, English at `/en/`.

A static, bilingual [Astro](https://astro.build) 6 site with two small React 19 islands,
hand-written CSS and every piece of content in JSON locale files validated by Zod at build
time. Deployed to GitHub Pages by GitHub Actions on every push to `main`.

## Layout

```text
.github/workflows/deploy.yml   build frontend/ and publish frontend/dist to GitHub Pages
frontend/                      the Astro project (everything else lives here)
  locales/{es,en}.json         ALL site content: projects, experience, education, languages, copy
  src/features/<section>/      one folder per page section (hero, projects, technologies, …)
  src/features/technologies/tech.config.ts   the technologies grid
  src/shared/                  i18n (schema + loader), config (site links, SEO), layout, ui, lib
  public/                      static files (fonts, og-default.png, images/<project>/)
```

## Commands

```bash
cd frontend
npm ci
npm run dev       # http://localhost:4321
npm run build     # static site in frontend/dist (fails on any locale schema error)
npm run preview   # serve the build
```

Requires Node.js ≥ 22.12. There is no test suite; `npm run build` is the check.

## Editing content

Edit `frontend/locales/es.json` **and** `frontend/locales/en.json` together (same project
`id`s, same order). Full guide — project fields, routing, styling, islands, deployment
and gotchas — in [`frontend/README.md`](frontend/README.md).
