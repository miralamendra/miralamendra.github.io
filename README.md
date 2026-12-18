# miralamendra.github.io

Personal website of Miral Amendra Seneviratne, urban researcher in Sri Lanka. Built with [Astro](https://astro.build),
GSAP, Lenis and a little raw WebGL2.

```sh
npm install
npm run dev      # local preview
npm run build    # static site in dist/
```

Pushing to `main` builds and deploys the site to GitHub Pages (`.github/workflows/deploy.yml`).

## Where things are

- `src/data/site.ts` name, contact, experience, methods, paper
- `src/data/work.ts` every project page, and the list of smaller projects
- `src/pages/index.astro` the homepage; `src/scripts/home.js` plays it as you scroll
- `src/scripts/lake.js`, `film.js`, `streets.js`, `dots.js` the lake, the herd, the walking map, the dot maps
- `DESIGN.md` colours, type and motion rules

Street data © OpenStreetMap contributors (ODbL). Forest maps derived from HILDA+.
The films, drawings, maps and photographs belong to Miral Amendra Seneviratne and may not be reused.
