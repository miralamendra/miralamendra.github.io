# miralamendra.github.io

Personal website of Miral Amendra Seneviratne, urban researcher in Sri Lanka. Built with [Astro](https://astro.build)
and a little raw WebGL2.

```sh
npm install
npm run dev      # local preview
npm run build    # static site in dist/
```

Pushing to `main` builds and deploys the site to GitHub Pages (`.github/workflows/deploy.yml`).

## Where things are

- `src/data/site.ts` name, menu, experience, methods, paper
- `src/data/work.ts` every project page, and the list of smaller projects
- `src/pages/` home (the wheel), index (`work/`), project pages, research, about
- `src/components/Me.astro` the portrait with its contour lines and callouts
- `src/scripts/home.js` the wheel and the opening
- `src/components/Panel.astro`, `src/scripts/panel/` the left panel: quote, work now, year clock, contact
- `src/scripts/streets.js`, `dots.js` the walking map and the forest map
- `public/art/` pictures, each with a smaller `-s` copy for phones
- `DESIGN.md` structure, colour, type and motion rules

Street data © OpenStreetMap contributors (ODbL). Forest maps derived from HILDA+.
The films, drawings, maps and photographs belong to Miral Amendra Seneviratne and may not be reused.
