# Ohm Patel · oPaz

A static portfolio built with Astro, TypeScript, Markdown and custom CSS. The public URL is [oapatel2303.github.io/Personal-Portfolio/](https://oapatel2303.github.io/Personal-Portfolio/). The redesign lives on `portfolio-v2` pending review.

## Run locally

Use a current Node 24 release with npm. From a PowerShell terminal in `Personal-Portfolio`, run these commands on a fresh checkout.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open [the development site](http://localhost:4321/Personal-Portfolio/) or the URL Astro prints if the port is busy. Keep the trailing slash. Save a Markdown, Astro or CSS file to see the result. Stop the server with Ctrl+C. After the first install you can usually start with `npm.cmd run dev`. Repeat `npm.cmd ci` when the lockfile changes.

| Command | What it does |
| --- | --- |
| `npm.cmd run check` | Syncs content types and checks Astro and TypeScript files |
| `npm.cmd run build` | Generates a fresh static site in `dist/` |
| `npm.cmd run preview` | Serves the last build at the configured project path |
| `npm.cmd test` | Starts a production preview on port 4322 and tests the existing build |
| `npm.cmd run verify` | Runs checks, builds, then tests |
| `npm.cmd audit` | Checks the installed dependency tree against npm’s current advisories |

Browser tests use installed Chrome by default. Set `$env:PW_CHANNEL = 'msedge'` to use Edge. To use Playwright Chromium, run `npx.cmd playwright install chromium` and set `$env:PW_CHANNEL = 'chromium'` in that terminal. The tests never require credentials. `npm` and `npx` work in shells that allow the standard npm launchers.

## How the site fits together

Astro executes the TypeScript between the two `---` lines of a component at build time and writes the template below it as HTML. The homepage, article text and navigation arrive in that HTML. The only browser code here is the small theme initializer and the interactions in `src/scripts/site.ts`. GitHub Pages can serve the result directly. There is no application server, database, analytics, runtime API or paid service.

| Location | Responsibility |
| --- | --- |
| [astro.config.mjs](astro.config.mjs) | Public origin, project base, trailing slashes, static output and sitemap |
| [src/data/profile.ts](src/data/profile.ts) | Name, availability, biography, experience, contact details, education and featured project |
| [src/content/projects](src/content/projects) | One Markdown file per project, including archived entries |
| [src/content.config.ts](src/content.config.ts) | Field validation and TypeScript types for project content |
| [src/lib/projects.ts](src/lib/projects.ts) | Sorting and partitioning of the collection |
| [src/lib/paths.ts](src/lib/paths.ts) | Project URLs and existence checks for optional public files |
| [src/pages/index.astro](src/pages/index.astro) | Homepage composition and section anchors |
| `src/pages/work/[id].astro` | One shared project template. `getStaticPaths()` chooses the URLs, and `render()` turns Markdown into HTML and section links |
| [src/layouts/Site.astro](src/layouts/Site.astro) | Document head, font preload, navigation, main slot, contact footer and scripts |
| [src/components](src/components) | Reusable hero, navigation, project preview, icons, footer and service diagram |
| [src/styles](src/styles) | Global tokens, home and project layouts, motion rules |
| [public](public) | Files copied directly to the build, including artwork, favicon and font notice |
| [tests/portfolio.spec.ts](tests/portfolio.spec.ts) | Playwright and axe checks against the production build |
| [.github/workflows/pages.yml](.github/workflows/pages.yml) | Manual build, verification and publication from main |

For a concrete editing exercise, change the summary in [bmo.md](src/content/projects/bmo.md) and save. Look for the same wording on the featured panel and BMO page. The template also uses that summary in the page’s social metadata.

## Edit personal details

Open `src/data/profile.ts`. Edit `intro` for the hero, `headline` for the short availability line and `availability` for the contact section. The paragraphs in `bio` control About, and the objects in `experience` appear in array order. Set `education.graduation` to update December 2027. The same email, GitHub and LinkedIn values feed every contact link.

To add a résumé, first review the PDF for personal details. Place an approved copy at `public/ohm-patel.pdf` and set `resume: 'ohm-patel.pdf'`. An empty field or absent file hides the link. The old PDF in the root `assets/` folder is excluded from the site build. Removing a link alone leaves any file in `public/` accessible, so remove superseded public documents too.

## Manage projects

1. Add a lowercase, hyphenated filename such as `src/content/projects/my-project.md`. The filename sets the ID, the cover filename and the public path `/Personal-Portfolio/work/my-project/`. Keep published IDs stable to preserve inbound links.
2. Start with the following structure. The lines between the delimiters are YAML data. Use second-level Markdown headings to build the article’s contents list. The template provides the page title.

```md
---
title: My project
summary: One sentence about what someone can do with it.
status: In development
order: 5
accent: blue
technologies: [TypeScript, SQLite]
---

## Why I built it

Describe the problem in your own words.

## A decision that mattered

Explain what you tried, the constraint you faced and how the result works.
```

3. Optionally add a public `source` or `demo` field with an HTTPS URL. Delete the field when the destination goes offline. For private projects, leave these fields out. Choose `aqua`, `violet`, `blue` or `amber` for the accent.
4. Add a landscape WebP cover at `public/art/my-project.webp`. The existing illustrations use a 764 × 508 canvas. Keep the subject centered for the wide feature crop. Without a cover the template uses a text layout.
5. Lower `order` values appear first. Equal values sort by ID. Set `featured` in `profile.ts` to the ID without `.md`. The selected item is removed from the other previews automatically. The build rejects an unknown or archived feature.
6. To retire work, set `archived: true` and update `status`. Choose another feature first if necessary. The archive displays the summary, status and optional source. The article URL leaves the build, so check for inbound links before retiring a public page.

### Add genuine media

Put reviewed, compressed images under `public/screenshots/`. Strip identifying metadata and redact chats, names, addresses and keys before copying anything into the repository. Add this optional field inside a project’s YAML, replacing the example descriptions and dimensions with those of the actual captures.

```yaml
screenshots:
  - file: screenshots/bmo-desktop.webp
    alt: Describe the relevant controls and state on the desktop.
    width: 1600
    height: 900
    caption: Desktop view
  - file: screenshots/bmo-phone.webp
    alt: Describe what changes in the narrow layout.
    width: 780
    height: 1688
```

The template skips missing files. Real images appear after the article, reserve their dimensions and load lazily. Use a public `demo` URL only for a separately reviewed demonstration. Never point the site at BMO, Discord services or the homelab. The current illustrations are concepts. The service map explains each role with a native radio group and associated descriptions, using no network requests. Edit its four entries in `ServiceMap.astro` if the services change.

## Design and interactions

- **Colors and typography** live in `src/styles/global.css`. Each `light-dark()` pair gives the light value first. Change `--paper`, `--ink`, `--body`, `--accent` and the button pair together, then check contrast. DM Sans is a variable font bundled locally by Fontsource. Technical details use the system monospace font. When replacing the main font, change its CSS import, the matching preload in `Site.astro` and the license notice in `public/licenses/`. DM Sans uses the [SIL Open Font License](public/licenses/dm-sans.txt).
- **Themes** follow the device via CSS until a user selects a theme. The head reads `opaz.theme` before paint, and the button writes a new value when clicked. The page still works when storage is unavailable. To restore system mode, remove that key from site storage and reload.
- **Artwork** uses matching day and night panoramas plus square phone crops in `public/art/`. CSS chooses the appropriate image. The Ω is part of the composition. The browser moves the whole scene a few pixels in response to a mouse, with no WebGL or animation library.
- **Motion** lives in `motion.css`. Native cross-document view transitions connect the gallery art to the detail page in supporting browsers. Anchor links and browser history stay native. Scroll-driven entry effects progressively enhance the content. Reduced motion turns off smooth scrolling, movement and transitions.
- **Scroll progress** uses the distance scrolled divided by document height minus viewport height. The script clamps the result between zero and one and uses it as the vertical scale of the right-edge line. Scroll events share one update per animation frame. A resize observer recalculates when layout changes. The navigation gains its floating background after 32 pixels.
- **SEO** comes from the title, description and optional image passed to `Site.astro`. The layout builds absolute canonical and social URLs. The sitemap integration discovers the generated routes. The layout links the sitemap and sets the robots meta tag on each page. A project-level `robots.txt` is included. Only the owner of the domain root controls the origin-wide robots file.

## Verification and maintenance

Run `npm.cmd run verify` before committing. Tests inspect each generated page and its internal links, local assets, themes, browser errors, accessible names, keyboard flow, history, touch, reduced motion, scroll progress, layout widths and common signs of private data. Review failures in `test-results/`. Automated scans cannot confirm every accessibility or privacy concern. Review the copy, image contents, keyboard focus, external links and both themes visually.

The runtime site contains no React, GSAP or client framework. Astro and the sitemap integration generate the output. Astro Check and TypeScript validate source files. Playwright and axe run during testing. The npm overrides apply only to SVGO 4.1.0 and select patched CSS parser packages. When upgrading Astro, check `npm.cmd ls svgo css-select css-what domutils`. Remove the overrides when upstream resolves to patched versions and repeat the clean install, audit and verification.

## Publication after review

Publication is manual. The workflow has only a `workflow_dispatch` trigger and checks for `refs/heads/main`. No Git operation in this local setup publishes the redesign. Leave the current Pages source in place throughout review.

1. Once publication is approved, move the repository’s Pages source to **GitHub Actions** under Settings → Pages before replacing the old branch-served homepage. This avoids treating the Astro source tree as a finished site.
2. Bring the reviewed branch into `main` through the approved GitHub workflow. The manual action becomes available from the default branch.
3. In Actions → Publish portfolio, choose Run workflow on `main`. The build job installs dependencies from the lockfile, installs Chromium, runs verification and packages only `dist/`. The deployment job uses the `github-pages` environment after a successful build.
4. Check the homepage, one direct project URL, theme persistence and the sitemap at the public address. The source files, tests and old résumé should stay outside the deployment artifact.

The origin and base are defined once in Astro’s configuration. Use `home` and `projectUrl()` for internal paths. A leading slash without the repository prefix would send a request to the account root. If the repository is renamed, update the configuration, the test expectations and the preview URL in the Playwright configuration.

Further reading includes [Astro content collections](https://docs.astro.build/en/guides/content-collections/), [Astro on GitHub Pages](https://docs.astro.build/en/guides/deploy/github/) and [GitHub’s custom Pages workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).
