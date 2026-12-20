# Portfolio — Cristián Camilo Rodríguez Montealegre

Personal portfolio site: a statically generated, fully bilingual (Spanish/English)
single-page site with dedicated detail pages per project. Built with **Astro 6** in
static output mode, with a small number of **React 19** islands for the parts that
genuinely need interactivity.

**Live:** <https://cami98735264.github.io>

The guiding constraint of the codebase is *ship almost no JavaScript*. Sections are
`.astro` components that render to plain HTML at build time; scroll reveals use native CSS
scroll-driven animations (with an `IntersectionObserver` fallback); only two components
hydrate in the browser.

---

## Tech stack

| Concern | Choice |
| --- | --- |
| Framework | [Astro](https://astro.build) 6 (`output: "static"`) |
| Interactive islands | React 19 via `@astrojs/react` |
| Styling | Hand-written CSS + custom-property design tokens (no CSS framework) |
| Content / i18n | JSON locale files validated at build time with [Zod](https://zod.dev) 4 |
| Icons | `astro-icon` + Iconify (`devicon`, `simple-icons`) and local SVGs |
| SEO | `@astrojs/sitemap`, canonical + Open Graph tags in the base layout |
| Hosting | GitHub Pages, deployed by GitHub Actions |

## Requirements

- **Node.js >= 22.12.0** (enforced by `engines` in `package.json`)
- npm (the repo ships a `package-lock.json`)

## Getting started

```bash
npm install
npm run dev        # dev server at http://localhost:4321
```

### Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the Astro dev server with HMR |
| `npm run build` | Build the static site into `dist/` |
| `npm run preview` | Serve the built `dist/` locally, as it will be deployed |
| `npm run astro` | Run the Astro CLI directly (e.g. `npm run astro -- add ...`) |

There is no test suite and no lint script in this project.

---

## Project structure

The source is organised **by feature**, not by file type. Anything used by more than one
feature lives under `src/shared/`.

```text
frontend/
├── locales/                  # ← all site content lives here
│   ├── es.json               #   Spanish (default locale)
│   └── en.json               #   English
├── public/                   # copied verbatim to the site root
│   ├── favicon.svg
│   ├── og-default.png        # default Open Graph image (1200×630)
│   ├── images/<project>/     # local project covers/screenshots (e.g. images/luca/)
│   └── fonts/                # self-hosted Inter (woff2 + ttf)
├── src/
│   ├── pages/                # file-based routes (see "Routing" below)
│   │   ├── index.astro                 # /            (es)
│   │   ├── 404.astro                   # /404         (es)
│   │   ├── projects/[projectid].astro  # /projects/:id
│   │   └── en/                         # the same three routes, English
│   ├── layouts/
│   │   └── BaseLayout.astro  # <html> shell, SEO tags, hreflang, global CSS
│   ├── features/             # one folder per section of the site
│   │   ├── hero/             # landing hero + "download CV" button
│   │   ├── projects/         # cards, detail page, static path generation
│   │   ├── technologies/     # grouped tech badges
│   │   ├── experience/       # work history cards
│   │   ├── education/
│   │   ├── languages/
│   │   ├── contact/          # contact form (React island)
│   │   └── not-found/
│   ├── shared/
│   │   ├── i18n/             # locale resolution, Zod schema, loader
│   │   ├── config/           # site links, SEO defaults, theme token mirror
│   │   ├── layout/           # Navbar, Footer, LanguageSwitcher
│   │   ├── ui/               # Button, Section, Rule, Grain
│   │   ├── motion/           # reveal animation CSS + JS fallback
│   │   └── lib/              # image tone detection, URL and string helpers
│   ├── styles/               # reset, tokens, base, fonts, global
│   ├── assets/               # images and SVG icons imported by components
│   └── icons/                # SVGs consumed by astro-icon
└── astro.config.mjs
```

### Path aliases

Declared in **both** `astro.config.mjs` (for Vite) and `tsconfig.json` (for the editor and
type-checker). If you add one, add it in both places or the build and IntelliSense will
disagree.

| Alias | Resolves to |
| --- | --- |
| `@layouts/*` | `src/layouts/*` |
| `@features/*` | `src/features/*` |
| `@ui/*` | `src/shared/ui/*` |
| `@layout/*` | `src/shared/layout/*` |
| `@motion/*` | `src/shared/motion/*` |
| `@i18n/*` | `src/shared/i18n/*` |
| `@config/*` | `src/shared/config/*` |
| `@lib/*` | `src/shared/lib/*` |
| `@styles/*` | `src/styles/*` |
| `@assets/*` | `src/assets/*` |

---

## Content and internationalisation

**All user-facing copy lives in `locales/es.json` and `locales/en.json`.** No section text
is hard-coded in components — components receive a validated `Translations` object and
read from it.

### The schema is enforced

`src/shared/i18n/schema.ts` defines a Zod schema for the entire locale file.
`loadTranslations()` parses each file against it and **throws a build error** if a file is
malformed:

```
[i18n] en.json failed schema validation: ...
```

This is deliberate: a missing key or a mistyped URL fails the build rather than rendering
an empty section. Translations are memoised per locale, so each file is parsed once.

### Adding or editing a project

Add an entry to `sections.projects.list` in **both** locale files, keeping the `id`
identical across the two — the detail routes are generated from the ids in `es.json`
(`src/features/projects/static-paths.ts`), so a project present only in `en.json` gets no
page at all. The list renders in array order (newest/strongest first); ids only name the
URL (`/projects/<id>/`), so never renumber them — give a new project the next free id.

```jsonc
{
  "id": 19,
  "title": "Project name",
  "description": "Shown on the card and at the top of the detail page.",
  "onlineUrl": "https://example.com",              // optional
  "docsUrl": "https://github.com/.../docs-repo",    // optional: public documentation link
  "githubUrl": {                                   // optional; both keys optional
    "frontend": "https://github.com/...",          // one repo only → labelled "View on GitHub"
    "backend":  "https://github.com/..."
  },
  "backgroundUrl": "/images/<project>/cover.png",  // required: URL or a public/ path
  "screenshots": ["/images/<project>/1.webp"],
  "projectNotes": ["A bullet point about the work."],
  "technologies": [
    { "name": "TypeScript", "backgroundColor": "#3178C6", "textColor": "#FFFFFF" }
  ]
}
```

Link fields are validated as URLs; image fields accept a URL or a root path served from
`public/` (the site is deployed at the domain root). Covers are shown at 16:10 on cards
and 21:9 in the desktop detail header, so keep a cover's content inside both crops (a
1200×630 image with ~100 px side margins works); screenshots are 16:10 tiles.
Never link a private repository. `screenshots`, `projectNotes` and
`technologies` are required arrays (they may be empty). The same pattern applies to the
`experience`, `education`, `languages` and `technologies` sections — check the schema for
the exact shape before adding fields.

### Routing

Astro's built-in i18n is configured with `defaultLocale: "es"` and
`prefixDefaultLocale: false`, so Spanish is served **unprefixed** and English lives under
`/en/`:

| Route | Locale |
| --- | --- |
| `/` | Spanish |
| `/projects/:id/` | Spanish |
| `/en/` | English |
| `/en/projects/:id/` | English |
| `/404`, `/en/404` | Per-locale not-found page |

`src/shared/i18n/locales.ts` holds the helpers — `localeUrl()` builds a link in a given
locale, `switchUrl()` maps the current path to its counterpart (used by the language
switcher), and `getAllLocaleUrls()` emits the `hreflang` alternates in `BaseLayout.astro`.

Because the site may be deployed under a sub-path, **do not hard-code internal links**.
Use `withBase()` from `@lib/urls` or the locale helpers, which respect
`import.meta.env.BASE_URL`.

---

## Styling and design system

CSS is loaded in a fixed cascade order from `src/styles/` — `reset.css`, `tokens.css`,
`base.css`, `fonts.css` — aggregated by `global.css`, which `BaseLayout.astro` imports
once for every page.

- **`tokens.css` is the single source of truth** for colour, spacing, type scale, radii
  and motion durations, all as CSS custom properties.
- `src/shared/config/theme.ts` is a **typed mirror** of those tokens that returns
  `var(--…)` references, so React islands can use tokens without duplicating values. It is
  synced by hand — update it when you add a token.
- Feature-local styles live next to their component (`ProjectCard.css`) or in a scoped
  `<style>` block inside the `.astro` file.

### Motion

`.reveal` elements animate in using native CSS `animation-timeline: view()`.
`src/shared/motion/reveal.ts` only installs an `IntersectionObserver` when the browser
lacks that support, and immediately reveals everything when
`prefers-reduced-motion: reduce` is set — so the animation costs nothing on modern
browsers and is fully skippable.

## React islands

Only two components ship JavaScript to the browser:

- **`features/projects/ProjectCard.tsx`** (`client:visible`) — truncates the description to
  three lines with an expand/collapse toggle
  ([`@re-dev/react-truncate`](https://truncate.js.org)), and samples the cover image on a
  canvas via `@lib/image-tone` to decide whether the artwork needs a light or dark backdrop
  behind it. Tone detection degrades silently to the default backdrop when the image is
  CORS-tainted or fails to load.
- **`features/contact/ContactForm.tsx`** — composes the message and hands it off to Gmail's
  compose URL. **There is no backend and no form service**; nothing is submitted to a
  server from this site.

Everything else is static HTML. Prefer `.astro` for new sections, and reach for React only
when a component needs client state.

---

## Deployment

Deployment is automatic. `.github/workflows/deploy.yml` **at the repository root** (this
project is one folder inside a multi-project repo) builds and publishes to GitHub Pages on
every push to `main`, and can also be triggered manually via *workflow_dispatch*:

1. `actions/setup-node` with Node 22 and an npm cache keyed on `frontend/package-lock.json`
2. `npm ci && npm run build`, with `frontend/` as the working directory
3. `frontend/dist` uploaded as the Pages artifact and deployed by `actions/deploy-pages`

`site` in `astro.config.mjs` is set to `https://cami98735264.github.io` and feeds the
sitemap and canonical URLs — change it there if the domain changes.

## Notes and gotchas

- `build.format` is `"directory"` and `trailingSlash` is `"ignore"`, so pages are emitted
  as `projects/3/index.html`.
- The site is **dark-only** (`color-scheme: dark`); there is no theme toggle.
- Contact details, social links and the author name live in `src/shared/config/site.ts`,
  not in the locale files.
- Most project images are **remote URLs** (older ones on iili.io, GitHub OpenGraph cards
  for repos); newer ones live in `public/images/`. A dead link shows as a broken image and
  blocks the card's image-tone detection, so check links (`curl -sL -o /dev/null -w
  "%{http_code}"`) when editing content.
- Section eyebrows (`"01 / Selected work"` …) use the navbar's numbering (projects 01 …
  languages 05, generated from the link order in `site.ts`), with the hero as 00 and
  contact as 06. Keep them in sync when sections move.
- Experience, summary and skills mirror the owner's CV; change them together.
